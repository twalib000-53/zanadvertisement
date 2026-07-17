import axiosClient from './axiosClient';

// Tourist
export function createBooking(data) {
  return axiosClient.post('/bookings/create/', data).then((res) => res.data);
}

export function getMyBookings() {
  return axiosClient.get('/bookings/my/').then((res) => res.data);
}

// Admin
export function getAllBookings(params = {}) {
  return axiosClient.get('/bookings/', { params }).then((res) => res.data);
}

export function updateBookingStatus(id, status) {
  return axiosClient.patch(`/bookings/${id}/status/`, { status }).then((res) => res.data);
}
