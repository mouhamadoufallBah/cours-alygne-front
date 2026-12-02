import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useTracks,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import "@livekit/components-styles";
import api from "@/services/api";
import { socket } from "@/services/socket";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ArrowLeft,
  UserPlus,
  Users,
  Loader2,
  CheckCheck,
  Sparkles,
  X,
} from "lucide-react";
import { MeetParticipantTile } from "@/components/lives/MeetParticipantTile";
import { MeetStudioDock } from "@/components/lives/MeetStudioDock";
import { ReactionBarAndOverlay } from "@/components/lives/ReactionBarAndOverlay";

function AdaptiveClassroomStage({
  sessionId,
  waitingList,
  isDrawerOpen,
  onToggleDrawer,
  onLeave,
}) {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  );

  const screenTrack = tracks.find((t) => t.source === Track.Source.ScreenShare);
  const cameraTracks = tracks.filter((t) => t.source !== Track.Source.ScreenShare);

  const gridClass =
    cameraTracks.length <= 1
      ? "grid-cols-1"
      : cameraTracks.length <= 4
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-2 lg:grid-cols-3";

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
          <MeetStudioDock
            waitingCount={waitingList.length}
            isDrawerOpen={isDrawerOpen}
            onToggleDrawer={onToggleDrawer}
            onLeave={onLeave}
          />
          <ReactionBarAndOverlay
            roomKey={sessionId}
            senderName="Professeur"
            showButtons={false}
          />
        </div>
      </div>
    </div>
  );
}

export default function TeacherLiveRoom() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [token, setToken] = useState(null);
  const [roomUrl, setRoomUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [waitingList, setWaitingList] = useState([]);
  const [admittingId, setAdmittingId] = useState(null);
  const [admittingAll, setAdmittingAll] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [latestToast, setLatestToast] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.post(`/lives/${sessionId}/start`);
        setToken(data.data.token);
        setRoomUrl(data.data.url);
      } catch (err) {
        console.error("Erreur de démarrage du live", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [sessionId]);

  useEffect(() => {
    if (!token) return;

    const fetchInitialWaiting = async () => {
      try {
        const { data } = await api.get(`/lives/${sessionId}/waiting`);
        setWaitingList(data.data || []);
      } catch (e) {
        console.error(e);
      }
    };
    fetchInitialWaiting();

    socket.connect();
    socket.emit("join_live_room", sessionId);

    socket.on("new_waiting_participant", (newParticipant) => {
      setWaitingList((prev) => {
        if (prev.some((item) => item.id === newParticipant.id)) return prev;
        return [...prev, newParticipant];
      });
      setLatestToast(newParticipant);
    });

    return () => {
      socket.off("new_waiting_participant");
      socket.disconnect();
    };
  }, [token, sessionId]);

  const handleAdmit = async (participantId) => {
    setAdmittingId(participantId);
    try {
      await api.post(`/lives/${sessionId}/participants/${participantId}/admit`);
      setWaitingList((prev) => prev.filter((p) => p.id !== participantId));
      if (latestToast?.id === participantId) setLatestToast(null);
    } catch (e) {
      console.error("Erreur d'admission", e);
    } finally {
      setAdmittingId(null);
    }
  };

  const handleAdmitAll = async () => {
    if (waitingList.length === 0) return;
    setAdmittingAll(true);
    try {
      await Promise.all(
        waitingList.map((invite) =>
          api.post(`/lives/${sessionId}/participants/${invite.id}/admit`)
        )
      );
      setWaitingList([]);
      setLatestToast(null);
    } catch (e) {
      console.error("Erreur admission groupée", e);
    } finally {
      setAdmittingAll(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-3 bg-background text-foreground">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Ouverture de la salle...</p>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="h-screen flex items-center justify-center bg-background p-6">
        <Card className="max-w-sm w-full">
          <CardHeader>
            <CardTitle className="text-base">Salle indisponible</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Impossible de démarrer la session vidéo pour le moment.
            </p>
            <Button
              className="w-full"
              onClick={() => navigate("/teacher/lives")}
            >
              Retour aux cours
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden">
      <header className="h-14 px-4 flex items-center justify-between bg-card/80 backdrop-blur border-b border-border shrink-0">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={() => navigate("/teacher/lives")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <span className="font-semibold text-sm">Salle de cours</span>
          <Badge
            variant="secondary"
            className="bg-accent text-accent-foreground border border-border rounded-full text-[11px]"
          >
            En direct
          </Badge>
        </div>

        {latestToast && (
          <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-full bg-card border border-border shadow-sm text-xs">
            <span className="truncate max-w-[180px]">
              <strong>{latestToast.nom}</strong> demande à entrer
            </span>
            <Button
              size="sm"
              className="h-7 px-2.5 rounded-full text-xs"
              onClick={() => handleAdmit(latestToast.id)}
            >
              Admettre
            </Button>
            <button
              type="button"
              onClick={() => setLatestToast(null)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 flex min-h-0 p-3 gap-3">
        <div className="flex-1 flex flex-col min-w-0">
          <LiveKitRoom
            video={false}
            audio={false}
            token={token}
            serverUrl={roomUrl}
            connect={true}
            onDisconnected={() => navigate("/teacher/lives")}
            className="flex-1 flex flex-col min-h-0"
          >
            <AdaptiveClassroomStage
              sessionId={sessionId}
              waitingList={waitingList}
              isDrawerOpen={isDrawerOpen}
              onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
              onLeave={() => navigate("/teacher/lives")}
            />
            <RoomAudioRenderer />
          </LiveKitRoom>
        </div>

        {isDrawerOpen && (
          <Card className="w-80 shrink-0 flex flex-col rounded-2xl min-h-0">
            <CardHeader className="p-4 pb-3 flex flex-row items-center justify-between space-y-0 border-b border-border">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Salle d&apos;attente ({waitingList.length})
              </CardTitle>
              {waitingList.length > 1 && (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={admittingAll}
                  onClick={handleAdmitAll}
                  className="h-7 px-2.5 rounded-lg text-xs gap-1"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Tout
                </Button>
              )}
            </CardHeader>

            <CardContent className="flex-1 p-0 min-h-0">
              {waitingList.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 gap-2">
                  <Sparkles className="h-5 w-5 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">
                    Aucun étudiant en attente pour l&apos;instant.
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-full p-3">
                  <div className="space-y-2">
                    {waitingList.map((invite) => {
                      const initial = invite.nom?.trim()?.[0]?.toUpperCase() || "?";
                      const busy = admittingId === invite.id || admittingAll;
                      return (
                        <div
                          key={invite.id}
                          className="p-2.5 rounded-xl bg-muted/50 border border-border flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="h-8 w-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-xs font-semibold shrink-0">
                              {initial}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-medium truncate">
                                {invite.nom}
                              </p>
                              <p className="text-[11px] text-muted-foreground truncate">
                                {invite.email}
                              </p>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() => handleAdmit(invite.id)}
                            className="h-8 px-2.5 rounded-lg text-xs gap-1 shrink-0"
                          >
                            {admittingId === invite.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <UserPlus className="h-3.5 w-3.5" />
                            )}
                            Admettre
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}