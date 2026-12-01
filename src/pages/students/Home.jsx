import { Link } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Card, CardContent } from "../../components/ui/card";
import { GraduationCap, BookOpen, Users, ArrowRight } from "lucide-react";
import Navbar from "../../components/layouts/Navbar";
import CourseList from "../../components/courses/CourseList";
import CourseFilters from "../../components/courses/CourseFilters";
import { useAuth } from "../../contexts/AuthContext";
import { useCourses } from "@/hooks/useCourses";
import { useState, useEffect } from "react";

export default function Home() {
  const { isAuthenticated } = useAuth();

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(8);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");

  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleCategoryChange = (value) => {
    setCategoryId(value);
    setPage(1);
  };

  const { courses, totalPages, loading, error } = useCourses({
    page,
    per_page: perPage,
    search: debouncedSearch,
    categoryId: categoryId === "all" ? "" : categoryId,
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar isAuthenticated={isAuthenticated} />

      <main>
        <section className="max-w-5xl mx-auto px-6 py-24 text-center">
          <Badge variant="secondary">Plateforme d'apprentissage</Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mt-6">
            Apprenez aujourd'hui.
            <br />
            Construisez votre avenir.
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mt-6">
            Découvrez des cours, développez vos compétences
            et progressez à votre rythme avec Cours-Alygne.
          </p>

          {!isAuthenticated && (
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <Link to="/register">
                <Button size="lg">Commencer <ArrowRight /></Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline">Se connecter</Button>
              </Link>
            </div>
          )}
        </section>

        <section className="max-w-6xl mx-auto px-6 pb-20 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="space-y-3">
              <BookOpen size={28} />
              <h2 className="font-semibold text-xl">Des cours accessibles</h2>
              <p className="text-muted-foreground">Découvrez des cours organisés en modules et leçons.</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-3">
              <GraduationCap size={28} />
              <h2 className="font-semibold text-xl">Apprenez à votre rythme</h2>
              <p className="text-muted-foreground">Développez vos connaissances progressivement.</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-3">
              <Users size={28} />
              <h2 className="font-semibold text-xl">Des enseignants</h2>
              <p className="text-muted-foreground">Accédez aux contenus proposés par les enseignants.</p>
            </CardContent>
          </Card>
        </section>

        <section className="max-w-7xl mx-auto px-6 pb-20">
          <h2 className="text-3xl font-bold">Découvrez nos cours</h2>
          <p className="text-muted-foreground mt-2 mb-8">
            Choisissez un cours et commencez votre apprentissage.
          </p>

          <CourseFilters
            search={search}
            onSearchChange={setSearch}
            categoryId={categoryId}
            onCategoryChange={handleCategoryChange}
          />

          <CourseList
            courses={courses}
            loading={loading}
            error={error}
            isAuthenticated={isAuthenticated}
            page={page}
            totalPages={totalPages}
            perPage={perPage}
            onPageChange={setPage}
            onPerPageChange={(v) => { setPerPage(v); setPage(1); }}
          />
        </section>
      </main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        © 2026 Cours-Alygne. Tous droits réservés.
      </footer>
    </div>
  );
}