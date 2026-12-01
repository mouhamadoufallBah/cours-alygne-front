import { Link } from "react-router-dom";
import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { BookOpen, Calendar } from "lucide-react";

// map catégorie (adapte selon ta DB)
const CATEGORIES = {
  1: "Développement Web",
  2: "Développement Mobile",
  3: "Data Science",
  4: "Intelligence Artificielle",
  5: "Cybersécurité",
  6: "Cloud Computing",
  7: "DevOps",
  8: "Design & UX/UI",
  9: "Marketing Digital",
  10: "Business & Entrepreneuriat",
  11: "Réseaux & Systèmes",
  12: "Blockchain & Crypto",
};

export default function CourseCard({ course }) {
  const {
    id,
    titre,
    description,
    imageUrl,
    categoryId,
    createdAt,
  } = course;

  const categoryLabel = CATEGORIES[categoryId] ?? "Général";

  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    : null;

  return (
    <Card className="flex flex-col overflow-hidden hover:shadow-lg transition-shadow group">
      {/* Image */}
      <div className="relative aspect-video overflow-hidden bg-muted">
        <img
          src={imageUrl}
          alt={titre}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.currentTarget.src = "/placeholder-course.jpg";
          }}
        />
        <Badge className="absolute top-3 left-3" variant="secondary">
          {categoryLabel}
        </Badge>
      </div>

      {/* Contenu */}
      <CardHeader className="pb-2">
        <h3 className="font-semibold text-lg line-clamp-2 min-h-[3.5rem]">
          {titre}
        </h3>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {description || "Aucune description disponible."}
        </p>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <BookOpen size={14} />
            Cours
          </span>
          {formattedDate && (
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              {formattedDate}
            </span>
          )}
        </div>
      </CardContent>

      {/* Action */}
      <CardFooter>
        <Button className="w-full">
          <Link to={`/courses/${id}`} className="block">
            Voir le cours
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}