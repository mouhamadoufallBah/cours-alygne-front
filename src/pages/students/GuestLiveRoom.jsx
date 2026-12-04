import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router'
import { LiveKitRoom, RoomAudioRenderer, useTracks } from '@livekit/components-react'
import { Track } from 'livekit-client'
import '@livekit/components-styles'
import api from '@/services/api'
import { socket } from '@/services/socket'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Video, Clock, Loader2, AlertCircle, LogIn, Lock } from 'lucide-react'
import { MeetParticipantTile } from '@/components/lives/MeetParticipantTile'
import { StudentStudioDock } from '@/components/lives/StudentStudioDock'
import { ReactionBarAndOverlay } from '@/components/lives/ReactionBarAndOverlay'
import { LiveChatPanel } from '@/components/lives/LiveChatPanel'

function StudentClassroomStage({ liveId, senderName, onLeave }) {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  )

  const { user } = useAuth()


  const screenTrack = tracks.find((t) => t.source === Track.Source.ScreenShare)
  const cameraTracks = tracks.filter((t) => t.source !== Track.Source.ScreenShare)

  const gridClass = cameraTracks.length <= 1 ? 'grid-cols-1' : cameraTracks.length <= 4 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 lg:grid-cols-3'

  return (
    <div className="relative flex-1 flex flex-col min-h-0">
      {screenTrack ? (
        <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-0 pb-20">
          <div className="flex-1 min-h-0">
            <MeetParticipantTile trackRef={screenTrack} />
          </div>
          <div className="w-full lg:w-64 shrink-0 grid grid-cols-2 lg:grid-cols-1 gap-2.5 overflow-y-auto">
            {cameraTracks.map((trackRef) => (
              <div key={`${trackRef.participant.identity}-cam`} className="h-36 lg:h-40">
                <MeetParticipantTile trackRef={trackRef} compact />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className={`flex-1 grid ${gridClass} gap-3 min-h-0 pb-20`}>
          {cameraTracks.map((trackRef) => (
            <MeetParticipantTile key={`${trackRef.participant.identity}-${trackRef.source}`} trackRef={trackRef} />
          ))}
        </div>
      )}

      <div className="pointer-events-none absolute bottom-3 inset-x-0 px-3 z-10 flex items-center justify-center gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
          <StudentStudioDock onLeave={onLeave} />
          <ReactionBarAndOverlay roomKey={liveId} senderName={senderName} />
          <LiveChatPanel senderName={user.name} />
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
  const [showCheck, setShowCheck] = useState(false)
  const [hasResponded, setHasResponded] = useState(false)
  const autoJoinedSlugRef = useRef(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
        if (!ignore) setLiveInfo(data?.data ?? data)
      } catch (err) {
        if (!ignore) setError(err.response?.data?.error?.message || 'Live introuvable.')
      } finally {
        if (!ignore) setLoadingInfo(false)
      }
    })()
    return () => { ignore = true }
  }, [slug])

  const fetchRoomToken = useCallback(async (participantTicket) => {
    const { data } = await api.post('/lives/participant/token', { ticket: participantTicket })
    const payload = data?.data ?? data
    setToken(payload.token)
    setRoomUrl(payload.url)
  }, [])

  const joinWithPayload = useCallback(async ({ targetNom, targetEmail }) => {
    setError('')
    setSubmitting(true)
    try {
      const { data } = await api.post(`/lives/public/${slug}/join`, { nom: targetNom.trim(), email: targetEmail.trim() })
      const payload = data?.data ?? data
      setTicket(payload.ticket)
      if (payload.status === 'admitted') await fetchRoomToken(payload.ticket)
    } catch (err) {
      setError(err.response?.data?.error?.message || "Impossible de rejoindre.")
    } finally {
      setSubmitting(false)
    }
  }, [slug, fetchRoomToken])

  useEffect(() => {
    if (!liveInfo || liveInfo.status === 'ended' || token) return
    if (autoJoinedSlugRef.current === slug) return
    const mode = liveInfo.accessMode ?? liveInfo.access_mode
    const canDirectJoin = mode === 'public_open' || (mode === 'private_enrolled' && isAuthenticated)
    if (!canDirectJoin) return
    autoJoinedSlugRef.current = slug
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void joinWithPayload({
      targetNom: (user?.name || nom || 'Participant').trim(),
      targetEmail: (user?.email || email || 'participant@local.dev').trim(),
    })
  }, [liveInfo, slug, token, isAuthenticated, user, nom, email, joinWithPayload])

  useEffect(() => {
    if (!ticket || token) return
    if (!socket.connected) socket.connect()
    socket.emit('join_waiting_ticket', ticket)
    const onAdmitted = async () => {
      try { await fetchRoomToken(ticket) } catch { setError('Erreur de connexion.') }
    }
    socket.on('participant_admitted', onAdmitted)
    return () => { socket.off('participant_admitted', onAdmitted) }
  }, [ticket, token, fetchRoomToken])

  const handleLeaveRoom = useCallback(() => {
    setToken(null)
    setRoomUrl(null)
    navigate('/')
  }, [navigate])

useEffect(() => {
  if (!token) return
  
  const onCheckStarted = () => {
    setShowCheck(true)
    setHasResponded(false)
  }

  // 👈 Nouvel écouteur pour fermer la modale à la fin du timer
  const onCheckResult = () => {
    setShowCheck(false)
  }

  const onLiveEnded = () => {
    alert("Le professeur a mis fin au live.")
    handleLeaveRoom()
  }
  
  socket.on('live_check_started', onCheckStarted)
  socket.on('live_check_result', onCheckResult) // 👈 Ajouté ici
  socket.on('live_ended', onLiveEnded)
  
  return () => {
    socket.off('live_check_started', onCheckStarted)
    socket.off('live_check_result', onCheckResult) // 👈 Ajouté ici
    socket.off('live_ended', onLiveEnded)
  }
}, [token, handleLeaveRoom])

  if (token && roomUrl) {
    const displaySender = (nom || user?.name || 'Participant').trim()
    const effectiveLiveId = liveInfo?.id || liveInfo?.liveId || liveInfo?.live?.id

    return (
      <div className="h-screen w-full flex flex-col bg-background text-foreground overflow-hidden">
        <header className="h-14 px-4 flex items-center justify-between bg-card/80 backdrop-blur border-b border-border shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-semibold text-sm truncate">{liveInfo?.titre || 'Cours en direct'}</span>
            <Badge variant="secondary" className="bg-accent text-accent-foreground border border-border rounded-full text-[11px]">Connecté</Badge>
          </div>
        </header>
        <main className="flex-1 flex flex-col min-h-0 p-3">
          <LiveKitRoom video={false} audio={false} token={token} serverUrl={roomUrl} connect={true} onDisconnected={handleLeaveRoom} className="flex-1 flex flex-col min-h-0">
            <StudentClassroomStage liveId={effectiveLiveId} senderName={displaySender} onLeave={handleLeaveRoom} />
            <RoomAudioRenderer />
          </LiveKitRoom>
        </main>

        {showCheck && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-background rounded-2xl p-6 shadow-xl max-w-sm w-full text-center space-y-4">
              <h3 className="text-xl font-bold">Êtes-vous là ?</h3>
              <p className="text-sm text-muted-foreground">Le professeur vérifie la présence. Répondez vite !</p>
              {!hasResponded ? (
                <Button size="lg" className="w-full" onClick={() => {
                  socket.emit('student_check_response', { liveId: effectiveLiveId })
                  setHasResponded(true)
                }}>
                  Oui, je suis là !
                </Button>
              ) : (
                <p className="text-green-600 font-semibold">Réponse envoyée !</p>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  const mode = liveInfo?.accessMode ?? liveInfo?.access_mode
  const isPrivateEnrolled = mode === 'private_enrolled'
  const needsLogin = isPrivateEnrolled && !isAuthenticated

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md rounded-2xl">
        <CardHeader className="items-center text-center space-y-2 pb-4">
          <div className="h-12 w-12 rounded-2xl bg-accent flex items-center justify-center">
            {isPrivateEnrolled ? <Lock className="h-6 w-6 text-primary" /> : <Video className="h-6 w-6 text-primary" />}
          </div>
          <CardTitle className="text-xl font-bold">{liveInfo?.titre || 'Rejoindre le live'}</CardTitle>
          <CardDescription>
            {loadingInfo || submitting ? 'Connexion...' : needsLogin ? 'Connectez-vous pour rejoindre.' : !ticket ? 'Renseignez vos informations.' : 'Demande transmise.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loadingInfo || submitting ? (
            <div className="py-8 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : liveInfo?.status === 'ended' ? (
            <div className="p-4 rounded-xl bg-muted text-center text-sm">Session terminée.</div>
          ) : needsLogin ? (
            <Button className="w-full h-10 gap-2" onClick={() => navigate('/login', { state: { from: location.pathname } })}>
              <LogIn className="h-4 w-4" /> Se connecter
            </Button>
          ) : !ticket ? (
            <form onSubmit={(e) => { e.preventDefault(); joinWithPayload({ targetNom: nom || 'Invité', targetEmail: email || 'guest@local.dev' }) }} className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Nom complet</label>
                <Input value={nom} onChange={(e) => setNom(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Email</label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <Button type="submit" disabled={submitting} className="w-full h-10 gap-2">
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />} Rejoindre
              </Button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-accent/70 flex items-start gap-3">
                <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-accent-foreground">En salle d'attente</p>
                  <p className="text-xs text-muted-foreground">Entrée automatique dès validation.</p>
                </div>
              </div>
            </div>
          )}
          {error && (
            <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" /><span>{error}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}