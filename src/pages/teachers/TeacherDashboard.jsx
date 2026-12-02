import { useState } from "react";
import { useTeacherCourses } from "@/hooks/useTeacherCourses";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, BookOpen, Video } from "lucide-react";
import CoursePagination from "@/components/courses/CoursePagination";
import { useNavigate } from "react-router-dom";


export default function TeacherDashboard() {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  
  const [perPage, setPerPage] = useState(8); 

  const { courses, totalPages, loading } = useTeacherCourses({ page, per_page: perPage });

  const handlePerPageChange = (newPerPage) => {
    setPerPage(newPerPage);
    setPage(1); 
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mes cours</h1>
          <p className="text-muted-foreground">
            Gérez vos cours et lancez des sessions live.
          </p>
        </div>
        <Button size="lg" className="gap-2" onClick={() => navigate("/teacher/courses/create")}>
  <PlusCircle size={18} />
  Créer un cours
</Button>
      </div>

      {loading ? (
        <p className="text-center py-10">Chargement de vos cours...</p>
      ) : courses.length === 0 ? (
        <div className="text-center py-20 border rounded-xl bg-muted/30">
          <BookOpen className="mx-auto mb-4 text-muted-foreground" size={48} />
          <h2 className="text-xl font-semibold">Vous n'avez créé aucun cours</h2>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Card key={course.id} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="line-clamp-1">{course.titre}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <BookOpen size={16} />
                      <span>{course.modules?.length || 0} modules</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Video size={16} />
                      <span>Lives</span>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full mt-auto">
                    Modifier
                  </Button>
                </CardContent>
              </Card>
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