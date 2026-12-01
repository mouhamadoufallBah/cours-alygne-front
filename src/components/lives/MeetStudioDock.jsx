import { useLocalParticipant, useRoomContext } from "@livekit/components-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  MonitorOff,
  PhoneOff,
  Users,
} from "lucide-react";

export function MeetStudioDock({
  waitingCount = 0,
  isDrawerOpen = false,
  onToggleDrawer,
  onLeave,
}) {
  const room = useRoomContext();
  const {
    localParticipant,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenShareEnabled,
  } = useLocalParticipant();

  const handleLeave = async () => {
    await room.disconnect();
    onLeave?.();
  };

  return (
    <div className="pointer-events-auto flex items-center justify-center gap-2 px-3.5 py-2 rounded-2xl bg-card/95 backdrop-blur-xl border border-border shadow-xl w-fit mx-auto">
      <Button
        type="button"
        size="icon"
        variant={isMicrophoneEnabled ? "secondary" : "destructive"}
        onClick={() => localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)}
        className="h-11 w-11 rounded-full"
        title={isMicrophoneEnabled ? "Couper le micro" : "Activer le micro"}
      >
        {isMicrophoneEnabled ? (
          <Mic className="h-4 w-4" />
        ) : (
          <MicOff className="h-4 w-4" />
        )}
      </Button>

      <Button
        type="button"
        size="icon"
        variant={isCameraEnabled ? "secondary" : "destructive"}
        onClick={() => localParticipant.setCameraEnabled(!isCameraEnabled)}
        className="h-11 w-11 rounded-full"
        title={isCameraEnabled ? "Couper la caméra" : "Activer la caméra"}
      >
        {isCameraEnabled ? (
          <Video className="h-4 w-4" />
        ) : (
          <VideoOff className="h-4 w-4" />
        )}
      </Button>

      <Button
        type="button"
        variant={isScreenShareEnabled ? "default" : "secondary"}
        onClick={() =>
          localParticipant.setScreenShareEnabled(!isScreenShareEnabled)
        }
        className="h-11 px-4 rounded-full gap-2"
      >
        {isScreenShareEnabled ? (
          <>
            <MonitorOff className="h-4 w-4" />
            <span className="hidden sm:inline text-xs font-medium">
              Arrêter partage
            </span>
          </>
        ) : (
          <>
            <MonitorUp className="h-4 w-4" />
            <span className="hidden sm:inline text-xs font-medium">
              Présenter
            </span>
          </>
        )}
      </Button>

      <Button
        type="button"
        variant={isDrawerOpen ? "default" : "outline"}
        onClick={onToggleDrawer}
        className="h-11 px-3.5 rounded-full gap-2"
      >
        <Users className="h-4 w-4" />
        <span className="hidden md:inline text-xs font-medium">Attente</span>
        {waitingCount > 0 && (
          <Badge className="h-5 min-w-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[11px] font-bold justify-center">
            {waitingCount}
          </Badge>
        )}
      </Button>

      <div className="h-6 w-px bg-border mx-0.5" />

      <Button
        type="button"
        variant="destructive"
        onClick={handleLeave}
        className="h-11 px-4 rounded-full gap-2 font-medium"
      >
        <PhoneOff className="h-4 w-4" />
        <span className="hidden sm:inline text-xs">Quitter</span>
      </Button>
    </div>
  );
}