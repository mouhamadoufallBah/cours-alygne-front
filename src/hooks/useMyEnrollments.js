import { useState, useEffect } from "react";
import api from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

export function useMyEnrollments() {
  const { isAuthenticated } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(isAuthenticated);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    let ignore = false;

    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/courses/enrollments/me");
        if (!ignore) setEnrollments(data?.data ?? []);
      } catch (err) {
        console.log(err);
        
        if (!ignore) setError("Impossible de charger vos cours.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => { ignore = true; };
  }, [isAuthenticated]);

  return { enrollments, loading, error };
}