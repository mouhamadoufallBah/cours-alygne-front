
import { useState, useEffect } from "react";
import api from "@/services/api";

export function useTeacherCourses({
  page = 1,
  perPage = 8,
  search = "",
} = {}) {
  const [courses, setCourses] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await api.get("/courses/teacher/my-courses", {
          params: {
            page,
            perPage,
            search: search.trim(),
          },
        });

        const payload = res?.data?.data ?? res?.data;

        if (!ignore) {
          setCourses(payload?.courses ?? []);
          setTotalPages(payload?.pagination?.total_pages ?? 1);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.error?.message ||
              "Impossible de charger vos cours."
          );
          setCourses([]);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 350);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [page, perPage, search]);

  return {
    courses,
    totalPages,
    loading,
    error,
  };
}
