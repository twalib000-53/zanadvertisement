import axiosClient from './axiosClient';

// Chat (shared between tourist and admin)
export function getMessages(bookingId) {
  return axiosClient.get(`/chat/${bookingId}/messages/`).then((res) => res.data);
}

export function sendMessage(bookingId, message) {
  return axiosClient.post(`/chat/${bookingId}/messages/`, { message }).then((res) => res.data);
}

// Admin inbox
export function getChatInbox() {
  return axiosClient.get('/chat/inbox/').then((res) => res.data);
}
