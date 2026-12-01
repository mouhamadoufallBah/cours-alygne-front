import { Link } from "react-router-dom";
import Navbar from "../../components/layouts/Navbar";
import MyCourseCard from "../../components/courses/MyCourseCard";
import { useAuth } from "../../contexts/AuthContext";
import { useMyEnrollments } from "@/hooks/useMyEnrollments";
import { Button } from "../../components/ui/button";
import { BookOpen } from "lucide-react";

export default function StudentDashboard() {
  const { isAuthenticated } = useAuth();
  const { enrollments, loading, error } = useMyEnrollments();

  return (
    <div className="min-h-screen bg-background">
      <Navbar isAuthenticated={isAuthenticated} />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Mon espace étudiant</h1>
          <p className="text-muted-foreground mt-2">
            Retrouvez tous les cours auxquels vous êtes inscrit.
          </p>
        </div>

        {loading && <p className="text-center py-10">Chargement de vos cours...</p>}
        
        {error && <p className="text-center text-destructive py-10">{error}</p>}

        {!loading && !error && enrollments.length === 0 && (
          <div className="text-center py-20 border rounded-xl bg-muted/30">
            <BookOpen className="mx-auto mb-4 text-muted-foreground" size={48} />
            <h2 className="text-xl font-semibold">Vous n'avez aucun cours</h2>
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
      </main>
    </div>
  );
}