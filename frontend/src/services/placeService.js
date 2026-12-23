import api from './api';

export async function getPlaces({ country, province, district }) {
  const { data } = await api.get('/places', { params: { country, province, district } });
  return data.places;
}

export async function createPlace(place) {
  const { data } = await api.post('/places', place);
  return data.place;
}

export async function deletePlace(id) {
  await api.delete(`/places/${id}`);
}

export async function updatePlace(id, place) {
  const { data } = await api.put(`/places/${id}`, place);
  return data.place;
}

// Uploads image files; returns their URLs to put in a place's `images`.
export async function uploadPlaceImages(files) {
  const form = new FormData();
  for (const file of files) form.append('images', file);
  const { data } = await api.post('/uploads/place-images', form);
  return data.urls;
}

export async function getPlace(id) {
  const { data } = await api.get(`/places/${id}`);
  return data.place;
}
