const cache = new Map();

export function setCourse(course) {
  if (course?.id) cache.set(course.id, course);
}

export function getCachedCourse(id) {
  return cache.get(Number(id));
}