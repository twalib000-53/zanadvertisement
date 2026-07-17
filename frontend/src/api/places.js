import axiosClient from './axiosClient';

// Public
export function getPlaces() {
  return axiosClient.get('/places/').then((res) => res.data);
}

export function getPlace(id) {
  return axiosClient.get(`/places/${id}/`).then((res) => res.data);
}

// Admin CRUD
export function createPlace(data) {
  return axiosClient.post('/places/', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((res) => res.data);
}

export function updatePlace(id, data) {
  if (data instanceof FormData) {
    return axiosClient.patch(`/places/${id}/`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data);
  }
  return axiosClient.put(`/places/${id}/`, data).then((res) => res.data);
}

export function deletePlace(id) {
  return axiosClient.delete(`/places/${id}/`);
}
