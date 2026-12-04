import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Video,
  Calendar,
  Copy,
  Check,
  Play,
  Square,
  Globe,
  UserCheck,
  Lock,
  Loader2,
  Plus,
} from "lucide-react";

const ACCESS_MODES = [
  {
    value: "public_open",
    label: "Public ouvert",
    description: "Tout le monde avec le lien rejoint directement sans validation.",
    icon: Globe,
  },
  {
    value: "public_approval",
    label: "Public sur validation",
    description: "Entrée en salle d'attente, vous acceptez ou refusez chaque personne.",
    icon: UserCheck,
  },
  {
    value: "private_enrolled",
    label: "Privé (inscrits au cours)",
    description: "Réservé aux apprenants connectés et inscrits au cours choisi.",
    icon: Lock,
  },
];

const STATUS_META = {
  scheduled: { label: "Planifié", variant: "secondary" },
  live: { label: "En direct", variant: "default" },
  ended: { label: "Terminé", variant: "outline" },
};

function extractList(payload, keys = []) {
  for (const key of keys) {
    if (Array.isArray(payload?.data?.data?.[key])) return payload.data.data[key];
    if (Array.isArray(payload?.data?.[key])) return payload.data[key];
  }
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  return [];
}

function extractEntity(payload, keys = []) {
  for (const key of keys) {
    if (payload?.data?.data?.[key]) return payload.data.data[key];
    if (payload?.data?.[key]) return payload.data[key];
  }
  return payload?.data?.data ?? payload?.data ?? payload;
}

function formatDateTime(isoString) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getDefaultDateTimeLocal() {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export default function TeacherLivesPage() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [lives, setLives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  // Formulaire de planification
  const [courseId, setCourseId] = useState("");
  const [titre, setTitre] = useState("");
  const [scheduledAt, setScheduledAt] = useState(getDefaultDateTimeLocal);
  const [accessMode, setAccessMode] = useState("public_approval");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Actions sur la liste
  const [copiedId, setCopiedId] = useState(null);
  const [endingId, setEndingId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setPageError("");
    try {
      const [coursesRes, livesRes] = await Promise.all([
        api.get("/courses"),
        api.get("/lives/teacher"),
      ]);
      const courseList = extractList(coursesRes, ["courses", "items", "rows"]);
      const liveList = extractList(livesRes, ["lives", "items", "rows"]);

      setCourses(courseList);
      setLives(liveList);

      if (courseList.length > 0) {
        setCourseId((prev) => prev || String(courseList[0].id));
      }
    } catch (err) {
      setPageError(
        err.response?.data?.error?.message ||
          "Impossible de charger vos cours ou vos sessions live."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const handleCreateLive = async (event) => {
    event.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!courseId) {
      setFormError("Veuillez sélectionner un cours.");
      return;
    }

    setCreating(true);
    try {
      const isoDate = new Date(scheduledAt).toISOString();
      const res = await api.post("/lives", {
        courseId: Number(courseId),
        titre: titre.trim(),
        scheduledAt: isoDate,
        accessMode,
      });

      const created = extractEntity(res, ["live"]);
      setLives((prev) => [created, ...prev]);
      setTitre("");
      setFormSuccess("Session live planifiée avec succès.");
    } catch (err) {
      setFormError(
        err.response?.data?.error?.message ||
          "Erreur lors de la planification du live."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleCopyLink = async (live) => {
    const shareUrl = `${window.location.origin}/live/${live.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(live.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === live.id ? null : prev));
      }, 2000);
    } catch {
      setPageError("Impossible de copier le lien automatiquement.");
    }
  };

  const handleEndLive = async (liveId) => {
    setEndingId(liveId);
    setPageError("");
    try {
      await api.post(`/lives/${liveId}/end`);
      setLives((prev) =>
        prev.map((item) =>
          item.id === liveId ? { ...item, status: "ended" } : item
        )
      );
    } catch (err) {
      setPageError(
        err.response?.data?.error?.message ||
          "Impossible de terminer cette session."
      );
    } finally {
      setEndingId(null);
    }
  };

  const courseTitleMap = new Map(courses.map((c) => [Number(c.id), c.titre]));

  return (
    <div className="min-h-screen bg-background text-foreground px-4 sm:px-8 py-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Sessions Live &amp; Visioconférences
            </h1>
            <p className="text-sm text-muted-foreground">
              Planifiez vos meet par cours et contrôlez les accès.
            </p>
          </div>
        </div>

        {pageError && (
          <p className="text-sm text-destructive font-medium">{pageError}</p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Formulaire de planification */}
          <Card className="lg:col-span-5 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Plus className="h-4 w-4 text-primary" />
                Planifier un live
              </CardTitle>
              <CardDescription>
                Choisissez le cours, la date/heure et le type de lien.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleCreateLive} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="live-course">Cours associé</Label>
                  <select
                    id="live-course"
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    disabled={loading || courses.length === 0}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                    required
                  >
                    <option value="">
                      {loading ? "Chargement..." : "Sélectionner un cours"}
                    </option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.titre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="live-titre">Titre de la session</Label>
                  <Input
                    id="live-titre"
                    type="text"
                    value={titre}
                    onChange={(e) => setTitre(e.target.value)}
                    placeholder="Ex. Session Q&A Chapitre 2"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="live-scheduled-at">Date et heure</Label>
                  <Input
                    id="live-scheduled-at"
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Mode d&apos;accès</Label>
                  <div className="space-y-2">
                    {ACCESS_MODES.map((mode) => {
                      const Icon = mode.icon;
                      const selected = accessMode === mode.value;
                      return (
                        <button
                          key={mode.value}
                          type="button"
                          onClick={() => setAccessMode(mode.value)}
                          className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition ${
                            selected
                              ? "border-primary bg-primary/10"
                              : "border-border hover:bg-muted/40"
                          }`}
                        >
                          <Icon className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold">{mode.label}</p>
                            <p className="text-[11px] text-muted-foreground leading-snug">
                              {mode.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {formError && (
                  <p className="text-xs text-destructive font-medium">
                    {formError}
                  </p>
                )}
                {formSuccess && (
                  <p className="text-xs text-primary font-medium">
                    {formSuccess}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={creating || loading || courses.length === 0}
                  className="w-full gap-2"
                >
                  {creating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Video className="h-4 w-4" />
                  )}
                  {creating ? "Planification..." : "Créer la session live"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Liste des lives */}
          <Card className="lg:col-span-7 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base">
                Mes sessions ({lives.length})
              </CardTitle>
              <CardDescription>
                Copiez le lien d&apos;invitation ou ouvrez la salle en direct.
              </CardDescription>
            </CardHeader>

            <CardContent>
              {loading ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Chargement des sessions...
                </div>
              ) : lives.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  Aucune session live planifiée pour le moment.
                </p>
              ) : (
                <div className="space-y-3">
                  {lives.map((live) => {
                    const statusInfo = STATUS_META[live.status] ?? {
                      label: live.status,
                      variant: "secondary",
                    };
                    const modeInfo = ACCESS_MODES.find(
                      (m) => m.value === (live.accessMode ?? live.access_mode)
                    );
                    const courseName =
                      courseTitleMap.get(Number(live.courseId ?? live.course_id)) ??
                      `Cours #${live.courseId ?? live.course_id}`;
                    const isCopied = copiedId === live.id;
                    const isEnding = endingId === live.id;

                    return (
                      <div
                        key={live.id}
                        className="p-4 rounded-xl border border-border bg-card space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <p className="text-sm font-semibold truncate">
                              {live.titre}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {courseName}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Badge variant={statusInfo.variant}>
                              {statusInfo.label}
                            </Badge>
                            {modeInfo && (
                              <Badge variant="outline">{modeInfo.label}</Badge>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5 text-primary shrink-0" />
                          <span>
                            {formatDateTime(live.scheduledAt ?? live.scheduled_at)}
                          </span>
                        </div>

                        <Separator />

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleCopyLink(live)}
                            className="gap-1.5"
                          >
                            {isCopied ? (
                              <Check className="h-3.5 w-3.5 text-primary" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            {isCopied ? "Lien copié" : "Copier le lien"}
                          </Button>

                          <div className="flex items-center gap-2">
                            {live.status !== "ended" && (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() =>
                                  navigate(`/teacher/lives/${live.id}/room`)
                                }
                                className="gap-1.5"
                              >
                                <Play className="h-3.5 w-3.5" />
                                {live.status === "live"
                                  ? "Rejoindre la salle"
                                  : "Démarrer le live"}
                              </Button>
                            )}

                            {live.status === "live" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                disabled={isEnding}
                                onClick={() => handleEndLive(live.id)}
                                className="gap-1.5"
                              >
                                {isEnding ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Square className="h-3.5 w-3.5" />
                                )}
                                Terminer
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}