import axiosClient from './axiosClient';

// Public
export function getBlogPosts(params = {}) {
  return axiosClient.get('/blog/', { params }).then((res) => res.data);
}

export function getBlogPost(id) {
  return axiosClient.get(`/blog/${id}/`).then((res) => res.data);
}

// Admin CRUD
export function createBlogPost(data) {
  return axiosClient.post('/blog/', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((res) => res.data);
}

export function updateBlogPost(id, data) {
  if (data instanceof FormData) {
    data.append('_method', 'PUT');
    return axiosClient.post(`/blog/${id}/`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data);
  }
  return axiosClient.put(`/blog/${id}/`, data).then((res) => res.data);
}

export function deleteBlogPost(id) {
  return axiosClient.delete(`/blog/${id}/`);
}
