import api from './api';

export async function getAnnexes({ country, province, district }) {
  const { data } = await api.get('/annexes', { params: { country, province, district } });
  return data.annexes;
}

export async function createAnnex(annex) {
  const { data } = await api.post('/annexes', annex);
  return data.annex;
}

export async function deleteAnnex(id) {
  await api.delete(`/annexes/${id}`);
}
