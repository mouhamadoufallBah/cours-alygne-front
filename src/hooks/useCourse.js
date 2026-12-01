import { useState, useEffect } from "react";
import { getCourseById } from "@/services/courseService";
import { setCourse as cacheCourse, getCachedCourse } from "@/services/courseCache";

export function useCourse(id) {
  const cached = getCachedCourse(id);
  const [course, setCourse] = useState(cached ?? null);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    if (cached) return; // déjà en cache → pas de requête

    let ignore = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getCourseById(id);
        const c = res?.data ?? null;
        if (!ignore && c) {
          cacheCourse(c);
          setCourse(c);
        }
      } catch {
        if (!ignore) setError("Cours introuvable.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => { ignore = true; };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  return { course, loading, error };
}