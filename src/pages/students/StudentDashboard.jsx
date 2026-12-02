import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import MyCourseCard from "../../components/courses/MyCourseCard";
import { useMyEnrollments } from "@/hooks/useMyEnrollments";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "../../components/ui/card";
import api from "@/services/api";
import { socket } from "@/services/socket";
import {
  BookOpen,
  Video,
  Calendar,
  Globe,
  UserCheck,
  Lock,
  ArrowUpRight,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Footer } from "@/components/layouts/Footer";

const ACCESS_MODE_META = {
  public_open: { label: "Public ouvert", icon: Globe },
  public_approval: { label: "Sur validation", icon: UserCheck },
  private_enrolled: { label: "Privé · Inscrit", icon: Lock },
};

function extractLivesList(payload) {
  if (Array.isArray(payload?.data?.data?.lives)) return payload.data.data.lives;
  if (Array.isArray(payload?.data?.lives)) return payload.data.lives;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  return [];
}

function formatDateTime(isoString) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { enrollments, loading, error } = useMyEnrollments();

  const [lives, setLives] = useState([]);
  const [livesLoading, setLivesLoading] = useState(true);
  const [livesError, setLivesError] = useState("");
  const [accessFilter, setAccessFilter] = useState("all"); // 'all' | 'public' | 'private'

  const fetchAvailableLives = useCallback(async (silent = false) => {
    if (!silent) setLivesLoading(true);
    setLivesError("");
    try {
      const res = await api.get("/lives/available");
      const list = extractLivesList(res).filter((item) => item.status !== "ended");
      setLives(list);
    } catch (err) {
      if (!silent) {
        setLivesError(
          err.response?.data?.error?.message ||
            "Impossible de charger les lives disponibles."
        );
      }
    } finally {
      if (!silent) setLivesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAvailableLives();
  }, [fetchAvailableLives]);

  // Synchronisation temps réel via Socket.io
  useEffect(() => {
    socket.connect();
    socket.emit("join_student_lives");

    const onConnect = () => {
      socket.emit("join_student_lives");
    };

    const handleRealtimeUpdate = () => {
      void fetchAvailableLives(true);
    };

    socket.on("connect", onConnect);
    socket.on("live_created", handleRealtimeUpdate);
    socket.on("live_started", handleRealtimeUpdate);
    socket.on("live_ended", handleRealtimeUpdate);

    return () => {
      socket.off("connect", onConnect);
      socket.off("live_created", handleRealtimeUpdate);
      socket.off("live_started", handleRealtimeUpdate);
      socket.off("live_ended", handleRealtimeUpdate);
      socket.disconnect();
    };
  }, [fetchAvailableLives]);

  const filteredLives = lives.filter((live) => {
    const mode = live.accessMode ?? live.access_mode ?? "public_approval";
    if (accessFilter === "public") {
      return mode === "public_open" || mode === "public_approval";
    }
    if (accessFilter === "private") {
      return mode === "private_enrolled";
    }
    return true;
  });

  const liveNowCount = lives.filter((l) => l.status === "live").length;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-12 space-y-12">
        {/* Section Lives en temps réel */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                <Video className="h-5 w-5 text-primary" />
                Sessions Live disponibles
              </h2>
              {liveNowCount > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-destructive/15 text-destructive border border-destructive/30">
                  <span className="h-2 w-2 rounded-full bg-destructive animate-ping" />
                  <span className="-ml-3.5 h-2 w-2 rounded-full bg-destructive" />
                  {liveNowCount} en direct
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={accessFilter === "all" ? "default" : "outline"}
                onClick={() => setAccessFilter("all")}
              >
                Tous ({lives.length})
              </Button>
              <Button
                type="button"
                size="sm"
                variant={accessFilter === "public" ? "default" : "outline"}
                onClick={() => setAccessFilter("public")}
              >
                Publics
              </Button>
              <Button
                type="button"
                size="sm"
                variant={accessFilter === "private" ? "default" : "outline"}
                onClick={() => setAccessFilter("private")}
              >
                Privés
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => fetchAvailableLives(false)}
                disabled={livesLoading}
                aria-label="Rafraîchir les lives"
              >
                <RefreshCw
                  className={`h-4 w-4 ${livesLoading ? "animate-spin" : ""}`}
                />
              </Button>
            </div>
          </div>

          {livesError && (
            <p className="text-sm text-destructive">{livesError}</p>
          )}

          <Card className="rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">
                Lives publics et privés liés à vos cours
              </CardTitle>
              <CardDescription className="text-xs">
                Mise à jour automatique en temps réel lorsqu&apos;un formateur démarre ou crée une session.
              </CardDescription>
            </CardHeader>

            <CardContent>
              {livesLoading ? (
                <div className="py-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Chargement des sessions live...
                </div>
              ) : filteredLives.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Aucune session live disponible pour le moment.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredLives.map((live) => {
                    const isLiveNow = live.status === "live";
                    const modeKey =
                      live.accessMode ?? live.access_mode ?? "public_approval";
                    const modeMeta =
                      ACCESS_MODE_META[modeKey] ?? ACCESS_MODE_META.public_approval;
                    const ModeIcon = modeMeta.icon;

                    return (
                      <div
                        key={live.id}
                        className={`p-4 rounded-xl border flex flex-col justify-between gap-4 transition ${
                          isLiveNow
                            ? "border-primary/50 bg-primary/5"
                            : "border-border bg-card"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold line-clamp-1">
                              {live.titre}
                            </p>

                            {isLiveNow ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 shrink-0">
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                                </span>
                                LIVE
                              </span>
                            ) : (
                              <Badge variant="secondary" className="shrink-0">
                                Planifié
                              </Badge>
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
                              {formatDateTime(
                                live.scheduledAt ?? live.scheduled_at
                              )}
                            </span>
                          </div>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          variant={isLiveNow ? "default" : "outline"}
                          onClick={() => navigate(`/live/${live.slug}`)}
                          className="w-full gap-1.5"
                        >
                          {isLiveNow ? "Rejoindre le direct" : "Ouvrir la fiche"}
                          <ArrowUpRight className="h-4 w-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Section Cours inscrits */}
        <section>
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Mon espace étudiant</h1>
            <p className="text-muted-foreground mt-2">
              Retrouvez tous les cours auxquels vous êtes inscrit.
            </p>
          </div>

          {loading && (
            <p className="text-center py-10">Chargement de vos cours...</p>
          )}

          {error && (
            <p className="text-center text-destructive py-10">{error}</p>
          )}

          {!loading && !error && enrollments.length === 0 && (
            <div className="text-center py-20 border rounded-xl bg-muted/30">
              <BookOpen
                className="mx-auto mb-4 text-muted-foreground"
                size={48}
              />
              <h2 className="text-xl font-semibold">
                Vous n&apos;avez aucun cours
              </h2>
              <p className="text-muted-foreground mt-2 mb-6">
                Découvrez notre catalogue et inscrivez-vous à un cours.
              </p>
              <Button asChild>
                <Link to="/">Voir le catalogue</Link>
              </Button>
            </div>
          )}

          {!loading && !error && enrollments.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {enrollments.map((enrollment) => (
                <MyCourseCard key={enrollment.id} enrollment={enrollment} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}