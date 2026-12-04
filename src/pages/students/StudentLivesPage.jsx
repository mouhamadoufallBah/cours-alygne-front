import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router'
import api from '@/services/api'
import { socket } from '@/services/socket'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import {
  Video,
  Calendar,
  Globe,
  UserCheck,
  Lock,
  Loader2,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react'

const MODE_META = {
  public_open: {
    label: 'Public direct',
    icon: Globe,
  },
  public_approval: {
    label: 'Public (validation)',
    icon: UserCheck,
  },
  private_enrolled: {
    label: 'Privé (cours inscrit)',
    icon: Lock,
  },
}

function extractList(payload, keys = []) {
  for (const key of keys) {
    if (Array.isArray(payload?.data?.data?.[key])) return payload.data.data[key]
    if (Array.isArray(payload?.data?.[key])) return payload.data[key]
  }
  if (Array.isArray(payload?.data?.data)) return payload.data.data
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload)) return payload
  return []
}

function formatDateTime(isoString) {
  if (!isoString) return '—'
  return new Date(isoString).toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function StudentLivesPage() {
  const navigate = useNavigate()

  const [lives, setLives] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadLives = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    setError('')
    try {
      const res = await api.get('/lives/available')
      const list = extractList(res, ['lives', 'items', 'rows']).filter(
        (item) => item.status !== 'ended'
      )
      setLives(list)
    } catch (err) {
      if (!silent) {
        setError(
          err.response?.data?.error?.message ||
            'Impossible de charger les sessions live disponibles.'
        )
      }
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadLives()
  }, [loadLives])

  useEffect(() => {
    socket.connect()
    socket.emit('join_student_lives')

    const onConnect = () => {
      socket.emit('join_student_lives')
    }

    const onRealtimeChange = () => {
      void loadLives(true)
    }

    socket.on('connect', onConnect)
    socket.on('live_created', onRealtimeChange)
    socket.on('live_started', onRealtimeChange)
    socket.on('live_ended', onRealtimeChange)

    return () => {
      socket.off('connect', onConnect)
      socket.off('live_created', onRealtimeChange)
      socket.off('live_started', onRealtimeChange)
      socket.off('live_ended', onRealtimeChange)
      socket.disconnect()
    }
  }, [loadLives])

  const filteredLives = lives.filter((live) => {
    const mode = live.accessMode ?? live.access_mode ?? 'public_approval'
    if (filter === 'public') return mode === 'public_open' || mode === 'public_approval'
    if (filter === 'private') return mode === 'private_enrolled'
    return true
  })

  return (
    <div className="min-h-screen bg-background text-foreground px-4 sm:px-8 py-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Lives disponibles
            </h1>
            <p className="text-sm text-muted-foreground">
              Retrouvez les sessions publiques et les lives privés de vos cours.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={filter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('all')}
            >
              Tous ({lives.length})
            </Button>
            <Button
              type="button"
              variant={filter === 'public' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('public')}
            >
              Publics
            </Button>
            <Button
              type="button"
              variant={filter === 'private' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('private')}
            >
              Privés
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => loadLives(false)}
              disabled={loading}
              aria-label="Actualiser"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        {error && (
          <p className="text-sm text-destructive font-medium">{error}</p>
        )}

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Video className="h-4 w-4 text-primary" />
              Sessions ({filteredLives.length})
            </CardTitle>
            <CardDescription>
              Cliquez sur rejoindre pour ouvrir la salle ou la salle d&apos;attente.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {loading ? (
              <div className="py-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                Chargement des lives...
              </div>
            ) : filteredLives.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                Aucune session live disponible pour ce filtre.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredLives.map((live) => {
                  const modeKey = live.accessMode ?? live.access_mode ?? 'public_approval'
                  const modeMeta = MODE_META[modeKey] ?? MODE_META.public_approval
                  const ModeIcon = modeMeta.icon
                  const isLiveNow = live.status === 'live'

                  return (
                    <div
                      key={live.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-4 ${
                        isLiveNow
                          ? 'border-primary/50 bg-primary/5'
                          : 'border-border bg-card'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold">{live.titre}</p>
                          {isLiveNow ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 shrink-0">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                              </span>
                              LIVE
                            </span>
                          ) : (
                            <Badge variant="secondary">Planifié</Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <ModeIcon className="h-3.5 w-3.5 text-primary" />
                            {modeMeta.label}
                          </span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-primary" />
                            {formatDateTime(live.scheduledAt ?? live.scheduled_at)}
                          </span>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant={isLiveNow ? 'default' : 'outline'}
                        onClick={() => navigate(`/live/${live.slug}`)}
                        className="w-full gap-1.5"
                      >
                        {isLiveNow ? 'Rejoindre le direct' : 'Rejoindre la session'}
                        <ArrowUpRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}