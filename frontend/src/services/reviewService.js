import api from './api';

// Public: reviews + rating summary for a place (admins also get hidden ones).
export async function getReviews(placeId) {
  const { data } = await api.get(`/places/${placeId}/reviews`);
  return data; // { reviews, summary: { average, count, breakdown } }
}

// Public: anyone can post a review.
export async function postReview(placeId, review) {
  const { data } = await api.post(`/places/${placeId}/reviews`, review);
  return data;
}

// Admin moderation.
export async function setReviewStatus(id, status) {
  const { data } = await api.patch(`/reviews/${id}`, { status });
  return data.review;
}

export async function deleteReview(id) {
  await api.delete(`/reviews/${id}`);
}
