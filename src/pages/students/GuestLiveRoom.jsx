import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router'
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useTracks,
} from '@livekit/components-react'
import { Track } from 'livekit-client'
import '@livekit/components-styles'
import api from '@/services/api'
import { socket } from '@/services/socket'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Video,
  Clock,
  Loader2,
  AlertCircle,
  LogIn,
  Lock,
} from 'lucide-react'
import { MeetParticipantTile } from '@/components/lives/MeetParticipantTile'
import { StudentStudioDock } from '@/components/lives/StudentStudioDock'
import { ReactionBarAndOverlay } from '@/components/lives/ReactionBarAndOverlay'

function StudentClassroomStage({ liveId, senderName, onLeave }) {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  )

  const screenTrack = tracks.find((t) => t.source === Track.Source.ScreenShare)
  const cameraTracks = tracks.filter((t) => t.source !== Track.Source.ScreenShare)

  const gridClass =
    cameraTracks.length <= 1
      ? 'grid-cols-1'
      : cameraTracks.length <= 4
      ? 'grid-cols-1 sm:grid-cols-2'
      : 'grid-cols-2 lg:grid-cols-3'

  return (
    <div className="relative flex-1 flex flex-col min-h-0">
      {screenTrack ? (
        <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-0 pb-20">
          <div className="flex-1 min-h-0">
            <MeetParticipantTile trackRef={screenTrack} />
          </div>
          <div className="w-full lg:w-64 shrink-0 grid grid-cols-2 lg:grid-cols-1 gap-2.5 overflow-y-auto">
            {cameraTracks.map((trackRef) => (
              <div
                key={`${trackRef.participant.identity}-cam`}
                className="h-36 lg:h-40"
              >
                <MeetParticipantTile trackRef={trackRef} compact />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className={`flex-1 grid ${gridClass} gap-3 min-h-0 pb-20`}>
          {cameraTracks.map((trackRef) => (
            <MeetParticipantTile
              key={`${trackRef.participant.identity}-${trackRef.source}`}
              trackRef={trackRef}
            />
          ))}
        </div>
      )}

      <div className="pointer-events-none absolute bottom-3 inset-x-0 px-3 z-10 flex items-center justify-center gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
          <StudentStudioDock onLeave={onLeave} />
          <ReactionBarAndOverlay roomKey={liveId} senderName={senderName} />
        </div>
      </div>
    </div>
  )
}

export default function GuestLiveRoom() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated } = useAuth()

  const [liveInfo, setLiveInfo] = useState(null)
  const [loadingInfo, setLoadingInfo] = useState(true)

  const [nom, setNom] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [ticket, setTicket] = useState(null)
  const [token, setToken] = useState(null)
  const [roomUrl, setRoomUrl] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const autoJoinedSlugRef = useRef(null)

  useEffect(() => {
    if (user?.name && !nom) setNom(user.name)
    if (user?.email && !email) setEmail(user.email)
  }, [user, nom, email])

  useEffect(() => {
    let ignore = false
    autoJoinedSlugRef.current = null

    ;(async () => {
      setLoadingInfo(true)
      setError('')
      try {
        const { data } = await api.get(`/lives/public/${slug}`)
        if (!ignore) {
          setLiveInfo(data?.data ?? data)
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.error?.message ||
              'Live introuvable ou lien invalide.'
          )
        }
      } finally {
        if (!ignore) {
          setLoadingInfo(false)
        }
      }
    })()

    return () => {
      ignore = true
    }
  }, [slug])

  const fetchRoomToken = useCallback(async (participantTicket) => {
    const { data } = await api.post('/lives/participant/token', {
      ticket: participantTicket,
    })
    const payload = data?.data ?? data
    setToken(payload.token)
    setRoomUrl(payload.url)
  }, [])

  const joinWithPayload = useCallback(
    async ({ targetNom, targetEmail }) => {
      setError('')
      setSubmitting(true)
      try {
        const { data } = await api.post(`/lives/public/${slug}/join`, {
          nom: targetNom.trim(),
          email: targetEmail.trim(),
        })
        const payload = data?.data ?? data
        setTicket(payload.ticket)

        if (payload.status === 'admitted') {
          await fetchRoomToken(payload.ticket)
        }
      } catch (err) {
        setError(
          err.response?.data?.error?.message ||
            "Impossible de rejoindre ce live. Vérifiez le lien ou votre inscription."
        )
      } finally {
        setSubmitting(false)
      }
    },
    [slug, fetchRoomToken]
  )

  useEffect(() => {
    if (!liveInfo || liveInfo.status === 'ended' || token) return
    if (autoJoinedSlugRef.current === slug) return

    const mode = liveInfo.accessMode ?? liveInfo.access_mode
    const canDirectJoin =
      mode === 'public_open' || (mode === 'private_enrolled' && isAuthenticated)

    if (!canDirectJoin) return

    autoJoinedSlugRef.current = slug
    const effectiveNom = (user?.name || nom || 'Participant').trim()
    const effectiveEmail = (user?.email || email || 'participant@local.dev').trim()

    void joinWithPayload({
      targetNom: effectiveNom,
      targetEmail: effectiveEmail,
    })
  }, [liveInfo, slug, token, isAuthenticated, user, nom, email, joinWithPayload])

  useEffect(() => {
    if (!ticket || token) return

    if (!socket.connected) {
      socket.connect()
    }
    socket.emit('join_waiting_ticket', ticket)

    const onAdmitted = async () => {
      try {
        await fetchRoomToken(ticket)
      } catch {
        setError('Erreur lors de la connexion à la salle.')
      }
    }

    const onRejected = () => {
      setError("Votre demande d'accès a été refusée par le professeur.")
    }

    socket.on('participant_admitted', onAdmitted)
    socket.on('participant_rejected', onRejected)

    return () => {
      socket.off('participant_admitted', onAdmitted)
      socket.off('participant_rejected', onRejected)
    }
  }, [ticket, token, fetchRoomToken])

  const handleJoinSubmit = async (e) => {
    e.preventDefault()
    await joinWithPayload({
      targetNom: nom || 'Invité',
      targetEmail: email || 'guest@local.dev',
    })
  }

  const handleManualEnter = async () => {
    if (!ticket) return
    setError('')
    setSubmitting(true)
    try {
      await fetchRoomToken(ticket)
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          "Vous n'êtes pas encore admis par le professeur. Patientez..."
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleLeaveRoom = () => {
    setToken(null)
    setRoomUrl(null)
    navigate('/')
  }

  if (token && roomUrl) {
    const displaySender = (nom || user?.name || 'Participant').trim()
const effectiveLiveId = liveInfo?.id || liveInfo?.liveId || liveInfo?.live?.id;
    return (
      <div className="h-screen w-full flex flex-col bg-background text-foreground overflow-hidden">
        <header className="h-14 px-4 flex items-center justify-between bg-card/80 backdrop-blur border-b border-border shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-semibold text-sm truncate">
              {liveInfo?.titre || 'Cours en direct'}
            </span>
            <Badge
              variant="secondary"
              className="bg-accent text-accent-foreground border border-border rounded-full text-[11px]"
            >
              Connecté
            </Badge>
          </div>
          {displaySender && (
            <span className="hidden sm:inline text-xs text-muted-foreground truncate">
              {displaySender}
            </span>
          )}
        </header>

        <main className="flex-1 flex flex-col min-h-0 p-3">
          <LiveKitRoom
            video={false}
            audio={false}
            token={token}
            serverUrl={roomUrl}
            connect={true}
            onDisconnected={handleLeaveRoom}
            className="flex-1 flex flex-col min-h-0"
          >
            <StudentClassroomStage
              liveId={effectiveLiveId}
              senderName={displaySender}
              onLeave={handleLeaveRoom}
            />
            <RoomAudioRenderer />
          </LiveKitRoom>
        </main>
      </div>
    )
  }

  const mode = liveInfo?.accessMode ?? liveInfo?.access_mode
  const isPrivateEnrolled = mode === 'private_enrolled'
  const needsLogin = isPrivateEnrolled && !isAuthenticated

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
      <Card className="w-full max-w-md rounded-2xl border-border bg-card shadow-sm">
        <CardHeader className="items-center text-center space-y-2 pb-4">
          <div className="h-12 w-12 rounded-2xl bg-accent text-accent-foreground border border-border flex items-center justify-center">
            {isPrivateEnrolled ? (
              <Lock className="h-6 w-6 text-primary" />
            ) : (
              <Video className="h-6 w-6 text-primary" />
            )}
          </div>
          <CardTitle className="text-xl font-bold tracking-tight">
            {liveInfo?.titre || 'Rejoindre le live'}
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm text-muted-foreground">
            {loadingInfo || submitting
              ? 'Connexion directe à la salle en cours...'
              : needsLogin
              ? 'Connectez-vous avec votre compte inscrit au cours pour accéder à ce live privé.'
              : !ticket
              ? 'Renseignez vos informations pour demander l’accès.'
              : 'Votre demande a bien été transmise au formateur.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {loadingInfo || submitting ? (
            <div className="py-8 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : liveInfo?.status === 'ended' ? (
            <div className="p-4 rounded-xl bg-muted border border-border text-center text-sm text-muted-foreground">
              Cette session live est terminée.
            </div>
          ) : needsLogin ? (
            <Button
              type="button"
              className="w-full h-10 rounded-xl font-medium gap-2"
              onClick={() =>
                navigate('/login', {
                  state: { from: location.pathname },
                })
              }
            >
              <LogIn className="h-4 w-4" />
              Se connecter pour rejoindre
            </Button>
          ) : !ticket ? (
            <form onSubmit={handleJoinSubmit} className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Nom complet
                </label>
                <Input
                  placeholder="Ex. Aminata Diop"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  className="bg-background border-input"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Adresse e-mail
                </label>
                <Input
                  type="email"
                  placeholder="aminata@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-background border-input"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full h-10 rounded-xl font-medium gap-2"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? 'Connexion...' : "Rejoindre la salle d'attente"}
              </Button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-accent/70 border border-border flex items-start gap-3">
                <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-accent-foreground">
                    En salle d&apos;attente
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Vous entrerez automatiquement dès que le professeur validera votre accès.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                onClick={handleManualEnter}
                disabled={submitting}
                size="lg"
                variant="outline"
                className="w-full rounded-xl font-medium gap-2"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                {submitting ? 'Vérification...' : 'Vérifier mon accès'}
              </Button>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}