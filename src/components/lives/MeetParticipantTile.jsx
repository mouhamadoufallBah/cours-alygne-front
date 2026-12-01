import { VideoTrack, useIsSpeaking } from "@livekit/components-react";
import { Badge } from "@/components/ui/badge";
import { MicOff, Monitor } from "lucide-react";

export function MeetParticipantTile({ trackRef, compact = false }) {
  const { participant, publication, source } = trackRef;
  const isSpeaking = useIsSpeaking(participant);
  const isMuted = !participant.isMicrophoneEnabled;
  const isVideoOff = !publication || publication.isMuted;
  const displayName = participant.name || participant.identity || "Participant";
  const initial = displayName.trim()[0]?.toUpperCase() || "?";

  return (
    <div
      className={`relative rounded-2xl overflow-hidden bg-card border transition-all h-full w-full flex items-center justify-center shadow-sm ${
        isSpeaking
          ? "border-primary ring-2 ring-ring/40"
          : "border-border"
      }`}
    >
      {!isVideoOff ? (
        <VideoTrack
          trackRef={trackRef}
          className={`h-full w-full ${
            source === "screen_share" ? "object-contain bg-muted/40" : "object-cover"
          }`}
        />
      ) : (
        <div className="flex flex-col items-center gap-2">
          <div
            className={`${
              compact ? "h-11 w-11 text-sm" : "h-16 w-16 text-xl"
            } rounded-full bg-accent text-accent-foreground border border-border flex items-center justify-center font-semibold`}
          >
            {initial}
          </div>
          {!compact && (
            <span className="text-xs text-muted-foreground">Caméra coupée</span>
          )}
        </div>
      )}

      <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5">
        <Badge
          variant="secondary"
          className="bg-card/90 backdrop-blur-md border border-border text-card-foreground px-2.5 py-1 rounded-full gap-1.5 text-xs font-medium shadow-xs"
        >
          {source === "screen_share" && (
            <Monitor className="h-3.5 w-3.5 text-primary" />
          )}
          <span className="truncate max-w-[140px]">{displayName}</span>
          {isMuted && <MicOff className="h-3.5 w-3.5 text-destructive" />}
        </Badge>
      </div>
    </div>
  );
}