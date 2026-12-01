import { Link } from "react-router-dom";
import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";
import { BookOpen, PlayCircle } from "lucide-react";

export default function MyCourseCard({ enrollment }) {
    const { course, stats } = enrollment;

    if (!course) return null;

    return (
        <Card className="flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
            <div className="relative aspect-video overflow-hidden bg-muted">
                <img
                    src={course.imageUrl || "/placeholder-course.jpg"}
                    alt={course.titre}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.currentTarget.src = "/placeholder-course.jpg"; }}
                />
            </div>

            <CardHeader className="pb-2">
                <h3 className="font-semibold text-lg line-clamp-2">{course.titre}</h3>
            </CardHeader>

            <CardContent className="flex-1 space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-2">
                    {course.description}
                </p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                        <BookOpen size={14} />
                        {stats?.total_modules || 0} modules
                    </span>
                    <span>{stats?.total_lessons || 0} leçons</span>
                </div>
            </CardContent>

            <CardFooter className="pt-4 border-t mt-auto">
                <Link
                    to={`/courses/${course.id}`}
                    className="group flex w-full items-center justify-between rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                    <span>Continuer le cours</span>
                    <PlayCircle className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
            </CardFooter>
        </Card>
    );
}