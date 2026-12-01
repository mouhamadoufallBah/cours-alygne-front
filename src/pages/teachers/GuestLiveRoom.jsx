import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useTracks,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import "@livekit/components-styles";
import api from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Video,
  Clock,
  Loader2,
  AlertCircle,
  LogIn,
  Sparkles,
} from "lucide-react";
import { MeetParticipantTile } from "@/components/lives/MeetParticipantTile";
import { StudentStudioDock } from "@/components/lives/StudentStudioDock";

function StudentClassroomStage({ onLeave }) {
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

      <div className="pointer-events-none absolute bottom-3 inset-x-0 px-3 z-10">
        <StudentStudioDock onLeave={onLeave} />
      </div>
    </div>
  );
}

export default function GuestLiveRoom() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [ticket, setTicket] = useState(null);
  const [token, setToken] = useState(null);
  const [roomUrl, setRoomUrl] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleJoinWaitingRoom = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post(`/lives/public/${slug}/join`, {
        nom,
        email,
      });
      setTicket(data.data.ticket);
    } catch (err) {
      setError("Erreur pour rejoindre le live. Vérifiez le lien ou réessayez.");
    } finally {
      setLoading(false);
    }
  };

  const handleGetToken = async () => {
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post(`/lives/participant/token`, { ticket });
      setToken(data.data.token);
      setRoomUrl(data.data.url);
    } catch (err) {
      setError("Vous n'êtes pas encore admis par le professeur. Patientez...");
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveRoom = () => {
    setToken(null);
    setRoomUrl(null);
    navigate("/");
  };

  if (token && roomUrl) {
    return (
      <div className="h-screen w-full flex flex-col bg-background text-foreground overflow-hidden">
        <header className="h-14 px-4 flex items-center justify-between bg-card/80 backdrop-blur border-b border-border shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-semibold text-sm truncate">
              Cours en direct
            </span>
            <Badge
              variant="secondary"
              className="bg-accent text-accent-foreground border border-border rounded-full text-[11px]"
            >
              Connecté
            </Badge>
          </div>
          {nom && (
            <span className="hidden sm:inline text-xs text-muted-foreground truncate">
              {nom}
            </span>
          )}
        </header>

        <main className="flex-1 flex flex-col min-h-0 p-3">
          <LiveKitRoom
            video={false}
            audio={true}
            token={token}
            serverUrl={roomUrl}
            connect={true}
            onDisconnected={handleLeaveRoom}
            className="flex-1 flex flex-col min-h-0"
          >
            <StudentClassroomStage onLeave={handleLeaveRoom} />
            <RoomAudioRenderer />
          </LiveKitRoom>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
      <Card className="w-full max-w-md rounded-2xl border-border bg-card shadow-sm">
        <CardHeader className="items-center text-center space-y-2 pb-4">
          <div className="h-12 w-12 rounded-2xl bg-accent text-accent-foreground border border-border flex items-center justify-center">
            <Video className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-xl font-bold tracking-tight">
            Rejoindre le live
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm text-muted-foreground">
            {!ticket
              ? "Renseignez vos informations pour demander l'accès au cours."
              : "Votre demande a bien été transmise au formateur."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {!ticket ? (
            <form onSubmit={handleJoinWaitingRoom} className="space-y-3.5">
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
                disabled={loading}
                className="w-full h-10 rounded-xl font-medium gap-2"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? "Connexion..." : "Rejoindre la salle d'attente"}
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
                    Patientez pendant que le professeur valide votre entrée, puis cliquez sur le bouton ci-dessous.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                onClick={handleGetToken}
                disabled={loading}
                size="lg"
                className="w-full rounded-xl font-medium gap-2"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                {loading ? "Vérification..." : "Entrer dans la salle"}
              </Button>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-1 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Caméra coupée par défaut à l&apos;entrée</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}