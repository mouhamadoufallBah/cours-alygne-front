import { useCourse } from "./useCourse";

export function useLesson(courseId, lessonId) {
  const { course, loading, error } = useCourse(courseId);

  if (loading || error || !course) {
    return { course, lesson: null, module: null, loading, error, index: -1, total: 0 };
  }

  const modules = course.modules ?? [];

  let foundModule = null;
  let foundLesson = null;
  let flatIndex = -1;
  let counter = 0;

  for (const m of modules) {
    for (const l of m.lessons ?? []) {
      if (String(l.id) === String(lessonId)) {
        foundModule = m;
        foundLesson = l;
        flatIndex = counter;
      }
      counter++;
    }
  }

  return {
    course,
    module: foundModule,
    lesson: foundLesson,
    index: flatIndex,
    total: counter,
    loading: false,
    error: foundLesson ? null : "Leçon introuvable.",
  };
}