import { request } from './client';

export function listarOcorrencias(filters = {}) {
  return request('/ocorrencias', {}, filters);
}

export function detalharOcorrencia(id) {
  return request(`/ocorrencias/${id}`);
}

export function criarOcorrencia(payload) {
  return request('/ocorrencias', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function atualizarStatusOcorrencia(id, payload) {
  return request(`/ocorrencias/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
