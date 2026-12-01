import { useState, useEffect } from "react";
import { getAllCourse } from "@/services/courseService";

export function useCourses({ page = 1, per_page = 8, search = "", categoryId = "" } = {}) {
  const [courses, setCourses] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getAllCourse({ page, per_page, search, categoryId });
        if (!ignore) {
          setCourses(res?.data ?? []);
          setTotalPages(res?.meta?.total_pages ?? 1);
        }
      } catch {
        if (!ignore) setError("Impossible de charger les cours.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => { ignore = true; };
  }, [page, per_page, search, categoryId]);

  return { courses, totalPages, loading, error };
}