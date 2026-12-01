import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, PlayCircle, Lock } from "lucide-react";
import Navbar from "../../components/layouts/Navbar";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { useCourse } from "@/hooks/useCourse";
import { useEnrollments } from "@/hooks/useEnrollment"; // 👈 Nouveau hook
import { useAuth } from "@/contexts/AuthContext";

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const { course, loading, error } = useCourse(id);
  const { enrollments, loading: loadingEnrollments } = useEnrollments();

  if (loading || loadingEnrollments) return <p className="p-10 text-center">Chargement…</p>;
  if (error || !course) {
    return (
      <div className="p-10 text-center">
        <h1>{error || "Cours introuvable"}</h1>
        <Link to={isAuthenticated ? "/student" : "/"}>Retour aux cours</Link>
      </div>
    );
  }

  const modules = course.modules ?? [];
  const totalLessons = modules.reduce((s, m) => s + (m.lessons?.length ?? 0), 0);
  const firstLesson = modules[0]?.lessons?.[0];

  // 👈 On vérifie si l'utilisateur est inscrit à CE cours spécifique
  const isEnrolled = enrollments.some(
    (e) => Number(e.courseId || e.course_id) === Number(course.id)
  );

  const canAccess = (module) => {
    const isFree = Number(module.is_free) === 1 || module.is_free === true;
    return isFree || (isAuthenticated && isEnrolled);
  };

  const handleLockedClick = () => {
    if (!isAuthenticated) navigate("/login");
    else navigate(`/courses/${course.id}/enroll`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar isAuthenticated={isAuthenticated} />

      <main className="max-w-5xl mx-auto px-6 py-10">
        <Link to={isAuthenticated ? "/student" : "/"} className="flex items-center gap-2 mb-6">
          <ArrowLeft size={18} />
          Retour aux cours
        </Link>

        <div className="w-full h-80 bg-muted rounded-xl overflow-hidden">
          {course.imageUrl ? (
            <img src={course.imageUrl} alt={course.titre} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center"><BookOpen size={100} /></div>
          )}
        </div>

        <h1 className="text-4xl font-bold mt-8">{course.titre}</h1>
        <p className="text-muted-foreground mt-4">{course.description}</p>

        <div className="flex gap-3 mt-4">
          <Badge variant="secondary">{modules.length} module(s)</Badge>
          <Badge variant="secondary">{totalLessons} leçon(s)</Badge>
        </div>

        {/* Bouton principal */}
        <div className="mt-6">
          <Button
            size="lg"
            disabled={!firstLesson}
            onClick={() => {
              if (isAuthenticated && isEnrolled) {
                navigate(`/student/courses/${course.id}/lessons/${firstLesson.id}`);
              } else {
                handleLockedClick();
              }
            }}
          >
            {isAuthenticated && isEnrolled ? <PlayCircle /> : <Lock />}
            {!isAuthenticated
              ? "Se connecter pour commencer"
              : isEnrolled
              ? "Commencer le cours"
              : "S'inscrire au cours"}
          </Button>
        </div>

        {/* Bandeau d'information si pas inscrit */}
        {isAuthenticated && !isEnrolled && (
          <div className="mt-4 p-4 border rounded-xl bg-muted/40">
            <p className="text-sm text-muted-foreground">
              Inscrivez-vous à ce cours pour débloquer tous les modules.
            </p>
          </div>
        )}

        {/* Modules */}
        <section className="mt-12">
          <h2 className="text-2xl font-semibold mb-6">Contenu du cours</h2>
          <div className="space-y-4">
            {modules.map((module) => {
              const accessible = canAccess(module);
              
              // ✅ CORRECTION ICI pour l'affichage du Badge
              const isFreeModule = Number(module.is_free) === 1 || module.is_free === true;

              return (
                <div key={module.id} className="border rounded-xl">
                  <div className="flex items-center justify-between p-4 bg-muted/40">
                    <div>
                      <h3 className="font-semibold">{module.titre}</h3>
                      <p className="text-sm text-muted-foreground">
                        {module.lessons?.length ?? 0} leçon(s)
                      </p>
                    </div>
                    {isFreeModule ? (
                      <Badge>Gratuit</Badge>
                    ) : (
                      <Badge variant="secondary"><Lock size={12} className="mr-1" /> Payant</Badge>
                    )}
                  </div>
                  <div className="divide-y">
                    {(module.lessons ?? []).map((lesson) => (
                      <div key={lesson.id} className="flex items-center gap-4 p-4 hover:bg-muted/50">
                        <div className="bg-muted rounded-lg p-3 font-semibold text-sm">
                          {lesson.position}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{lesson.titre}</h4>
                          <p className="text-xs text-muted-foreground mt-1">{lesson.duree} min</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            if (accessible) {
                              navigate(`/student/courses/${course.id}/lessons/${lesson.id}`);
                            } else {
                              handleLockedClick();
                            }
                          }}
                          aria-label={accessible ? "Voir la leçon" : "Leçon verrouillée"}
                        >
                          {accessible ? (
                            <PlayCircle size={22} />
                          ) : (
                            <Lock size={22} className="text-muted-foreground" />
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}