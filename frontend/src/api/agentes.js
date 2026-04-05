import { request } from './client';

export function listarPosicoesAgentes() {
  return request('/agentes/posicoes');
}
