import { useState, useCallback, useMemo } from 'react'
import { useDataChannel, useLocalParticipant } from '@livekit/components-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MessageSquare, Send, X } from 'lucide-react'

const encoder = new TextEncoder()
const decoder = new TextDecoder()
const CHAT_TOPIC = 'live_chat'

export function LiveChatPanel({ senderName = 'Participant' }) {
  const [isOpen, setIsOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState([])
  const { localParticipant } = useLocalParticipant()

  const handleDataReceived = useCallback((msg) => {
    if (msg.topic && msg.topic !== CHAT_TOPIC) return
    try {
      const parsed = JSON.parse(decoder.decode(msg.payload))
      if (!parsed?.text) return
      setMessages((prev) => {
        if (prev.some((m) => m.id === parsed.id)) return prev
        return [...prev.slice(-99), parsed]
      })
    } catch {
      // Ignore les trames non JSON
    }
  }, [])

  const { send } = useDataChannel(CHAT_TOPIC, handleDataReceived)

  const resolvedSender = useMemo(() => {
    const clean = (senderName || '').trim()
    return clean || localParticipant?.name || localParticipant?.identity || 'Participant'
  }, [senderName, localParticipant])

  const handleSend = async (e) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return

    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text,
      senderName: resolvedSender,
      sentAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages((prev) => [...prev.slice(-99), item])
    setDraft('')

    await send(encoder.encode(JSON.stringify(item)), {
      reliable: true,
      topic: CHAT_TOPIC,
    })
  }

  return (
    <div className="relative">
      <Button
        type="button"
        variant={isOpen ? 'secondary' : 'outline'}
        size="sm"
        onClick={() => setIsOpen((prev) => !prev)}
        className="rounded-full h-9 px-3 gap-1.5 bg-card/90 backdrop-blur border-border shadow-sm"
      >
        <MessageSquare className="h-4 w-4" />
        <span className="text-xs font-medium">Chat</span>
      </Button>

      {isOpen && (
        <div className="fixed bottom-20 right-4 w-80 sm:w-96 max-h-[65vh] rounded-2xl bg-card border border-border shadow-lg flex flex-col z-40 overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <span className="text-sm font-semibold">Messages de la salle</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Fermer le chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <ScrollArea className="flex-1 p-3 space-y-2.5 min-h-48 max-h-80">
            {messages.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">
                Aucun message pour le moment.
              </p>
            ) : (
              <div className="space-y-2">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className="p-2.5 rounded-xl bg-muted/60 border border-border space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                      <span className="font-semibold text-foreground truncate">
                        {m.senderName}
                      </span>
                      <span className="shrink-0">{m.sentAt}</span>
                    </div>
                    <p className="text-xs text-foreground break-words">{m.text}</p>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <form onSubmit={handleSend} className="p-2.5 border-t border-border flex items-center gap-2">
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Écrire un message..."
              className="h-9 text-xs bg-background"
            />
            <Button type="submit" size="icon" className="h-9 w-9 shrink-0 rounded-xl" aria-label="Envoyer">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </div>
  )
}