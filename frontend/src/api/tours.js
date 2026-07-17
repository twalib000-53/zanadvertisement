import axiosClient from './axiosClient';

// Public
export function getTours(params = {}) {
  return axiosClient.get('/tours/', { params }).then((res) => res.data);
}

export function getTour(id) {
  return axiosClient.get(`/tours/${id}/`).then((res) => res.data);
}

export function getTourAddons(tourId) {
  return axiosClient.get(`/tours/${tourId}/addons/`).then((res) => res.data);
}

// Admin CRUD - Tours
export function createTour(data) {
  return axiosClient.post('/tours/', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((res) => res.data);
}

export function updateTour(id, data) {
  if (data instanceof FormData) {
    return axiosClient.patch(`/tours/${id}/`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data);
  }
  return axiosClient.put(`/tours/${id}/`, data).then((res) => res.data);
}

export function deleteTour(id) {
  return axiosClient.delete(`/tours/${id}/`);
}

// Admin CRUD - Addons
export function createAddon(tourId, data) {
  return axiosClient.post(`/tours/${tourId}/addons/`, data).then((res) => res.data);
}

export function updateAddon(tourId, addonId, data) {
  return axiosClient.put(`/tours/${tourId}/addons/${addonId}/`, data).then((res) => res.data);
}

export function deleteAddon(tourId, addonId) {
  return axiosClient.delete(`/tours/${tourId}/addons/${addonId}/`);
}
