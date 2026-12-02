
import { useState } from "react";
import { useTeacherCourses } from "@/hooks/useTeacherCourses";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import {
  PlusCircle,
  BookOpen,
  Layers,
  Clock,
  Radio,
  Search,
  X,
} from "lucide-react";

import CoursePagination from "@/components/courses/CoursePagination";
import { useNavigate } from "react-router-dom";

function getCourseStats(course) {
  const modules = course.modules ?? [];
  const lessons = modules.flatMap((module) => module.lessons ?? []);

  return {
    modules: modules.length,
    lessons: lessons.length,
    duration: lessons.reduce(
      (total, lesson) => total + (Number(lesson.duree) || 0),
      0
    ),
  };
}

function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  return remaining > 0 ? `${hours}h ${remaining}min` : `${hours}h`;
}

function CourseCard({ course }) {
  const navigate = useNavigate();
  const stats = getCourseStats(course);

  return (
    <Card className="group overflow-hidden border-border/60 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">

      {/* Cover */}
      <div className="relative aspect-[16/8] overflow-hidden bg-muted">
        <img
          src={course.imageUrl || "https://placehold.co/600x400"}
          alt={course.titre}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

        {/* <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Publié
        </span> */}

        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="line-clamp-2 text-base font-bold text-white">
            {course.titre}
          </h3>
        </div>
      </div>

      <CardContent className="space-y-4 p-4">

        <p className="line-clamp-2 min-h-9 text-xs leading-relaxed text-muted-foreground">
          {course.description || "Aucune description disponible."}
        </p>

        {/* Statistics */}
        <div className="grid grid-cols-3 divide-x rounded-lg bg-muted/40 py-2">

          <div className="flex flex-col items-center gap-1">
            <Layers size={15} className="text-primary" />
            <span className="text-sm font-semibold">
              {stats.modules}
            </span>
            <span className="text-[10px] text-muted-foreground">
              Modules
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <BookOpen size={15} className="text-primary" />
            <span className="text-sm font-semibold">
              {stats.lessons}
            </span>
            <span className="text-[10px] text-muted-foreground">
              Leçons
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <Clock size={15} className="text-primary" />
            <span className="text-sm font-semibold">
              {formatDuration(stats.duration)}
            </span>
            <span className="text-[10px] text-muted-foreground">
              Durée
            </span>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t pt-3">

          <span className="text-[11px] text-muted-foreground">
            {course.publishAt
              ? new Date(course.publishAt).toLocaleDateString("fr-FR")
              : "Non publié"}
          </span>

          <Button
            size="sm"
            className="h-8 gap-1.5 bg-emerald-600 px-3 text-xs text-white hover:bg-emerald-700"
            onClick={() =>
              navigate("/teacher/lives", {
                state: { courseId: course.id },
              })
            }
          >
            <Radio size={14} />
            Démarrer un live
          </Button>

        </div>
      </CardContent>
    </Card>
  );
}

export default function TeacherDashboard() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(8);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  const {
    courses,
    totalPages,
    loading,
    error,
  } = useTeacherCourses({
    page,
    perPage,
    search,
  });

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handlePerPageChange = (newPerPage) => {
    setPerPage(newPerPage);
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-7">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Mes cours
          </h1>

          <p className="mt-1 text-muted-foreground">
            Gérez vos formations et suivez leur contenu.
          </p>
        </div>

        <Button
          size="lg"
          className="gap-2"
          onClick={() => navigate("/teacher/courses/create")}
        >
          <PlusCircle size={18} />
          Créer un cours
        </Button>
      </div>

      {/* Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div className="relative w-full max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />

          <Input
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Rechercher un cours..."
            className="h-10 pl-10 pr-10"
          />

          {search && (
            <button
              type="button"
              onClick={() => handleSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <p className="text-sm text-muted-foreground">
          {loading
            ? "Recherche en cours..."
            : `${courses.length} cours affichés`}
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-[350px] animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>

      ) : courses.length === 0 ? (

        /* Empty state */
        <div className="rounded-2xl border border-dashed py-16 text-center">

          {search ? (
            <>
              <Search
                size={40}
                className="mx-auto mb-4 text-muted-foreground"
              />

              <h2 className="text-lg font-semibold">
                Aucun cours trouvé
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Aucun cours ne correspond à « {search} ».
              </p>

              <Button
                variant="outline"
                className="mt-5"
                onClick={() => handleSearchChange("")}
              >
                Effacer la recherche
              </Button>
            </>
          ) : (
            <>
              <BookOpen
                size={48}
                className="mx-auto mb-4 text-muted-foreground"
              />

              <h2 className="text-xl font-semibold">
                Vous n'avez créé aucun cours
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Commencez par créer votre première formation.
              </p>

              <Button
                className="mt-6 gap-2"
                onClick={() => navigate("/teacher/courses/create")}
              >
                <PlusCircle size={18} />
                Créer mon premier cours
              </Button>
            </>
          )}

        </div>

      ) : (

        /* Courses */
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>

          <CoursePagination
            page={page}
            totalPages={totalPages}
            perPage={perPage}
            onPageChange={setPage}
            onPerPageChange={handlePerPageChange}
          />
        </>
      )}

    </div>
  );
}
