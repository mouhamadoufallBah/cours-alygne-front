import CourseCard from "./CourseCard";
import CourseSkeleton from "./CourseSkeleton";
import CoursePagination from "./CoursePagination";
import AsyncState from "../AsyncState";

export default function CourseList({
  courses, loading, error, isAuthenticated,
  page, totalPages, perPage, onPageChange, onPerPageChange,
}) {
  const grid = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6";


  return (
    <AsyncState
      loading={loading}
      error={error}
      empty={!loading && !error && courses.length === 0}
      emptyMessage="Aucun cours disponible."
      loadingFallback={
        <div className={grid}>
          {Array.from({ length: perPage }).map((_, i) => <CourseSkeleton key={i} />)}
        </div>
      }
    >
      <div className="space-y-2">
        <div className={grid}>
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} isAuthenticated={isAuthenticated} />
          ))}
        </div>
        {totalPages > 1 && (
          <CoursePagination
            page={page}
            totalPages={totalPages}
            perPage={perPage}
            onPageChange={onPageChange}
            onPerPageChange={onPerPageChange}
          />
        )}
      </div>
    </AsyncState>
  );
}