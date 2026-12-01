import { useState, useEffect } from "react";
import api from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

export function useTeacherCourses({ page = 1, per_page = 8 } = {}) {
  const { isAuthenticated } = useAuth();
  const [courses, setCourses] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) return;
    let ignore = false;

    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/courses/teacher/my-courses?page=${page}&per_page=${per_page}`);
        if (!ignore) {
          setCourses(data?.data?.courses ?? []);
          setTotalPages(data?.data?.pagination?.total_pages ?? 1);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => { ignore = true; };
  }, [isAuthenticated, page, per_page]);

  return { courses, totalPages, loading };
}