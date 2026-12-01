import { useState, useEffect } from "react";
import api from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

export function useEnrollments() {
  const { isAuthenticated } = useAuth();
  const [enrollments, setEnrollments] = useState([]);

  const [loading, setLoading] = useState(isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let ignore = false;

    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/courses/enrollments/me");
        console.log(data, 'enrolled');
        
        if (!ignore) setEnrollments(data?.data ?? data ?? []);
      } catch (err) {
        console.error("Erreur enrollments", err);
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => { ignore = true; };
  }, [isAuthenticated]);

  return { enrollments, loading };
}