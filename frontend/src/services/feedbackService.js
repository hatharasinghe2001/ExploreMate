import api from './api';

// Anyone can send feedback (no sign-in needed).
export async function sendFeedback(feedback) {
  const { data } = await api.post('/feedback', feedback);
  return data;
}

// Admin only.
export async function getFeedback(status) {
  const { data } = await api.get('/feedback', { params: status ? { status } : {} });
  return data; // { feedback, counts: { new, total } }
}

export async function setFeedbackStatus(id, status) {
  const { data } = await api.patch(`/feedback/${id}`, { status });
  return data.feedback;
}

export async function deleteFeedback(id) {
  await api.delete(`/feedback/${id}`);
}
