import { request } from './client';

export function buscarResumoDashboard() {
  return request('/dashboard/resumo');
}
