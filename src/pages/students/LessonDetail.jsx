import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CodeXml, Lock } from "lucide-react";
import Navbar from "../../components/layouts/Navbar";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { useLesson } from "@/hooks/useLesson";
import { useEnrollments } from "@/hooks/useEnrollment";

export default function LessonDetail() {
  const { id, lessonId } = useParams();
  const { enrollments, loading: loadingEnrollments } = useEnrollments();
  
  const { course, module, lesson, index, total, loading, error } = useLesson(id, lessonId);

  const isEnrolled = enrollments && enrollments.some(
    (e) => e.courseId || e.course_id == id
  );

  const canAccessCourse = isEnrolled || module?.is_free == 1 || module?.is_free == true;

  if (loading || loadingEnrollments) return <p className="p-10 text-center">Chargement…</p>;

  if (error || !lesson) {
    return (
      <div className="p-10 text-center">
        <h1>{error || "Leçon introuvable"}</h1>
        <Link to={`/courses/${id}`}>Retour au cours</Link>
      </div>
    );
  }

  const lessonIsFree = module?.is_free == 1 || module?.is_free == true;

  if (!canAccessCourse && !lessonIsFree) {
    return (
      <div className="p-10 text-center">
        <h1>Accès refusé</h1>
        <p className="text-muted-foreground mt-2">
          Vous devez être inscrit à ce cours pour voir cette leçon.
        </p>
        <Link to={`/courses/${id}`} className="mt-4 inline-block underline">
          Retour au cours
        </Link>
      </div>
    );
  }

  const allLessons = (course.modules ?? []).flatMap((m) => m.lessons ?? []);
  const previousLesson = allLessons[index - 1];
  const nextLesson = allLessons[index + 1];
  const progress = ((index + 1) / total) * 100;
  const baseUrl = `/student/courses/${course.id}`;

  return (
    <div className="min-h-screen bg-background">
      <Navbar isAuthenticated={true} />

      <main className="max-w-5xl mx-auto px-6 py-10">
        <Link to={`/courses/${course.id}`} className="flex items-center gap-2 mb-8">
          <ArrowLeft size={18} />
          Retour au cours
        </Link>

        <p className="text-muted-foreground mb-4">{course.titre}</p>

        <div className="flex items-center justify-between mb-4">
          <Badge variant="secondary">{module?.titre}</Badge>
          <span className="text-sm text-muted-foreground">
            Leçon {index + 1} sur {total}
          </span>
        </div>

        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-green-600 rounded-full" style={{ width: `${progress}%` }} />
        </div>

        <h1 className="text-4xl font-bold mt-8">{lesson.titre}</h1>

        <p className="text-muted-foreground mt-4 leading-relaxed">
          Durée : {lesson.duree} min
        </p>

        <div className="bg-muted rounded-xl min-h-80 flex flex-col items-center justify-center gap-4 mt-8">
          <CodeXml size={64} />
          <h2 className="text-xl font-semibold">Contenu de la leçon</h2>
          <p className="text-muted-foreground">Support pédagogique</p>
        </div>

        <div className="flex items-center justify-between border-t mt-10 pt-6">
          {previousLesson ? (
            <Link to={`${baseUrl}/lessons/${previousLesson.id}`}>
              <Button variant="outline">
                <ArrowLeft size={18} />
                Précédente
              </Button>
            </Link>
          ) : (
            <Button variant="outline" disabled>
              <ArrowLeft size={18} />
              Précédente
            </Button>
          )}

          {nextLesson ? (
            canAccessCourse ? (
              <Link to={`${baseUrl}/lessons/${nextLesson.id}`}>
                <Button>
                  Suivante
                  <ArrowRight size={18} />
                </Button>
              </Link>
            ) : (
              <Button disabled className="gap-2">
                <Lock size={18} />
                Suivante
              </Button>
            )
          ) : (
            <Link to={`/courses/${course.id}`}>
              <Button>Terminer le cours</Button>
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}