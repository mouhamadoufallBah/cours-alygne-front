import api from './api';

export async function getAllCourse({ page = 1, per_page = 8, search = "", categoryId = "" } = {}) {
  const params = { page, per_page };
  
  if (search) params.search = search;
  if (categoryId) params.categoryId = categoryId;

  const response = await api.get('/courses', { params });
  
  return response.data; 
}

export async function getCourseById(id) {
  const response = await api.get(`/courses/${id}`);
  return response.data;
}