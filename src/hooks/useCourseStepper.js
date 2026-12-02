import { useState, useCallback } from "react";
import api from "@/services/api";

export function useCourseStepper() {
  const [step, setStep] = useState(1); // 1: Cours, 2: Modules, 3: Leçons, 4: Publication
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]); // [{ id, titre, lessons: [] }]
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const createCourse = useCallback(async ({ titre, description, imageUrl, categoryId }) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.post("/courses", {
        titre,
        description,
        imageUrl,
        categoryId: Number(categoryId),
      });
      const created = res?.data?.data?.course ?? res?.data?.data ?? res?.data;
      setCourse(created);
      setStep(2);
      return { ok: true, data: created };
    } catch (err) {
      const msg = err.response?.data?.error?.message || "Erreur lors de la création du cours.";
      setError(msg);
      return { ok: false };
    } finally {
      setSubmitting(false);
    }
  }, []);

  const addModule = useCallback(
    async ({ titre }) => {
      if (!course?.id) return { ok: false };
      setSubmitting(true);
      setError(null);
      try {
        const res = await api.post(`/courses/${course.id}/modules`, { titre });
        const createdModule = res?.data?.data?.module ?? res?.data?.data ?? res?.data;
        const normalized = { ...createdModule, lessons: createdModule?.lessons ?? [] };
        setModules((prev) => [...prev, normalized]);
        return { ok: true, data: normalized };
      } catch (err) {
        const msg = err.response?.data?.error?.message || "Erreur lors de l'ajout du module.";
        setError(msg);
        return { ok: false };
      } finally {
        setSubmitting(false);
      }
    },
    [course]
  );

  const addLesson = useCallback(async (moduleId, { titre, contenu, duree }) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.post(`/courses/modules/${moduleId}/lessons`, {
        titre,
        contenu,
        duree: Number(duree),
      });
      const createdLesson = res?.data?.data?.lesson ?? res?.data?.data ?? res?.data;
      setModules((prev) =>
        prev.map((mod) =>
          mod.id === moduleId
            ? { ...mod, lessons: [...(mod.lessons ?? []), createdLesson] }
            : mod
        )
      );
      return { ok: true, data: createdLesson };
    } catch (err) {
      const msg = err.response?.data?.error?.message || "Erreur lors de l'ajout de la leçon.";
      setError(msg);
      return { ok: false };
    } finally {
      setSubmitting(false);
    }
  }, []);

  const publishCourse = useCallback(async () => {
    if (!course?.id) return { ok: false };
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.post(`/courses/${course.id}/publish`);
      return { ok: true, data: res?.data };
    } catch (err) {
      const msg = err.response?.data?.error?.message || "Erreur lors de la publication du cours.";
      setError(msg);
      return { ok: false };
    } finally {
      setSubmitting(false);
    }
  }, [course]);

  return {
    step,
    setStep,
    course,
    modules,
    submitting,
    error,
    createCourse,
    addModule,
    addLesson,
    publishCourse,
  };
}