import axiosClient from './axiosClient';

export function loginUser(username, password) {
  return axiosClient
    .post('/auth/login/', { username, password })
    .then((res) => res.data);
}

export function registerUser(data) {
  return axiosClient
    .post('/auth/register/', data)
    .then((res) => res.data);
}

export function fetchMe() {
  return axiosClient.get('/auth/me/').then((res) => res.data);
}

export function refreshToken(refresh) {
  return axiosClient
    .post('/auth/refresh/', { refresh })
    .then((res) => res.data);
}
