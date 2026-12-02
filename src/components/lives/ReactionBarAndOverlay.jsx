import { useState, useEffect, useCallback } from 'react'
import { socket } from '@/services/socket'
import { Button } from '@/components/ui/button'

const REACTIONS = [
  { emoji: '❤️', label: 'Cœur' },
  { emoji: '👏', label: 'Applaudissements' },
  { emoji: '👍', label: 'Pouce levé' },
  { emoji: '🎉', label: 'Célébration' },
  { emoji: '✋', label: 'Lever la main' },
]

export function ReactionBarAndOverlay({ roomKey, senderName = 'Participant' }) {
  const [floatingItems, setFloatingItems] = useState([])

  const spawnReaction = useCallback((item) => {
    const id = item?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    const leftPercent = 15 + Math.floor(Math.random() * 65)

    setFloatingItems((prev) => [
      ...prev.slice(-24),
      {
        id,
        emoji: item?.emoji || '❤️',
        senderName: item?.senderName || '',
        leftPercent,
      },
    ])

    setTimeout(() => {
      setFloatingItems((prev) => prev.filter((entry) => entry.id !== id))
    }, 2300)
  }, [])

  useEffect(() => {
    if (!roomKey) return

    const joinRoom = () => {
      socket.emit('join_live_room', roomKey)
    }

    if (!socket.connected) {
      socket.connect()
    }
    joinRoom()

    const onReaction = (payload) => {
        console.log("RECV live_reaction:", payload)
      spawnReaction(payload)
    }

    socket.on('connect', joinRoom)
    socket.on('live_reaction', onReaction)

    return () => {
      socket.off('connect', joinRoom)
      socket.off('live_reaction', onReaction)
    }
  }, [roomKey, spawnReaction])

  const sendReaction = (emoji) => {
    if (!roomKey) return

    if (!socket.connected) {
      socket.connect()
    }
    socket.emit('join_live_room', roomKey)
    socket.emit('send_reaction', {
      liveId: roomKey,
      emoji,
      senderName: senderName || 'Participant',
    })
  }

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-20 h-72 z-30 overflow-hidden">
        {floatingItems.map((item) => (
          <div
            key={item.id}
            style={{ left: `${item.leftPercent}%` }}
            className="animate-meet-reaction absolute bottom-2 flex flex-col items-center gap-0.5 select-none"
          >
            <span className="text-3xl drop-shadow">{item.emoji}</span>
            {item.senderName && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-background/90 text-foreground border border-border whitespace-nowrap">
                {item.senderName}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="pointer-events-auto flex items-center gap-1 px-2 py-1 rounded-full bg-card/90 backdrop-blur border border-border shadow-sm">
        {REACTIONS.map((item) => (
          <Button
            key={item.emoji}
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => sendReaction(item.emoji)}
            title={item.label}
            aria-label={item.label}
            className="h-8 w-8 rounded-full text-base hover:scale-110 transition-transform"
          >
            {item.emoji}
          </Button>
        ))}
      </div>
    </>
  )
}