import { z } from 'zod';
import { analysisInputSchema, analysisResponseSchema, validatePhoto } from './validation';
import type { AnalysisRequest, AnalysisResponse } from './types';

export function isApiConfigured(): boolean { return Boolean(import.meta.env['VITE_LOTOMETRO_API_URL']?.trim()); }

/** Accepts the API base URL or the full /analyze URL. */
export function analyzeEndpoint(base: string): string {
  const url = new URL(base);
  if (!url.pathname.replace(/\/+$/, '').endsWith('/analyze')) url.pathname = `${url.pathname.replace(/\/+$/, '')}/analyze`;
  return url.toString();
}

async function errorDetail(response: Response): Promise<string | null> {
  try { const body: unknown = await response.json(); const detail = (body as { detail?: unknown } | null)?.detail; return typeof detail === 'string' && detail.length <= 300 ? detail : null; } catch { return null; }
}

/** Browser-only multipart POST to FastAPI /analyze with exactly image_file, capacity and establishment_type. */
export async function analyzePhoto(request: AnalysisRequest, signal?: AbortSignal): Promise<AnalysisResponse> {
  const input = analysisInputSchema.parse(request.input);
  const photoError = validatePhoto(request.photo);
  if (photoError) throw new Error(photoError);
  const base = import.meta.env['VITE_LOTOMETRO_API_URL']?.trim();
  if (!base) throw new Error('A API de análise ainda não está configurada. Nenhuma análise foi realizada.');
  if (!z.url().safeParse(base).success || !['https:', 'http:'].includes(new URL(base).protocol)) throw new Error('O endereço da API é inválido. Verifique a configuração.');
  const formData = new FormData();
  formData.append('image_file', request.photo);
  formData.append('capacity', String(input.capacity));
  formData.append('establishment_type', input.type);
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  const timeout = setTimeout(abort, 60000);
  try {
    const response = await fetch(analyzeEndpoint(base), { method: 'POST', body: formData, signal: controller.signal, credentials: 'omit' });
    if (!response.ok) {
      const detail = typeof response.json === 'function' ? await errorDetail(response) : null;
      if (response.status === 413) throw new Error('A API recusou o tamanho da imagem. Escolha uma imagem menor.');
      if (response.status === 415 || response.status === 422 || response.status === 400) throw new Error(detail ? `A API recusou os dados enviados: ${detail}` : 'A API recusou os dados enviados. Verifique a fotografia e os campos.');
      throw new Error(`A API não concluiu a análise (erro ${response.status}). Tente novamente.`);
    }
    const parsed = analysisResponseSchema.safeParse(await response.json());
    if (!parsed.success) throw new Error('A API retornou um resultado inválido. Nenhum dado foi exibido.');
    if (parsed.data.capacity !== input.capacity) throw new Error('A capacidade retornada pela API não corresponde à informada.');
    return parsed.data;
  } catch (error) {
    if (controller.signal.aborted) throw new Error('A análise foi interrompida ou excedeu 60 segundos. Tente novamente.');
    if (error instanceof TypeError) throw new Error('Não foi possível conectar à API. Verifique sua conexão e tente novamente.');
    if (error instanceof SyntaxError) throw new Error('A API retornou uma resposta ilegível. Tente novamente.');
    throw error;
  } finally { clearTimeout(timeout); signal?.removeEventListener('abort', abort); }
}
