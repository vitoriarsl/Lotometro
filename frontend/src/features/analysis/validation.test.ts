import { describe, expect, it } from 'vitest';
import { analysisInputSchema, analysisResponseSchema, base64ToDataUrl, establishmentSchema, establishmentTypes, MAX_FILE_BYTES, validatePhoto } from './validation';

const valid = { name: 'Restaurante Central', address: '', neighborhood: 'Centro', city: 'São Paulo', type: 'restaurante', capacity: 100 };
describe('Validação de fotografias', () => {
  it.each(['image/jpeg', 'image/png', 'image/webp'])('aceita %s', type => { expect(validatePhoto({ type, size: 1024 })).toBeNull(); });
  it('rejeita outros formatos antes do envio', () => { expect(validatePhoto({ type: 'image/gif', size: 1024 })).not.toBeNull(); });
  it('aceita até 10 MB e rejeita arquivos acima do limite', () => { expect(MAX_FILE_BYTES).toBe(10485760); expect(validatePhoto({ type: 'image/jpeg', size: 10485760 })).toBeNull(); expect(validatePhoto({ type: 'image/jpeg', size: 10485761 })).not.toBeNull(); });
  it('rejeita arquivos vazios', () => { expect(validatePhoto({ type: 'image/png', size: 0 })).not.toBeNull(); });
});
describe('Dados do estabelecimento', () => {
  it('usa exatamente os valores aceitos pela API', () => { expect(establishmentTypes).toEqual(['restaurante', 'academia', 'hospital', 'banco', 'bar', 'evento', 'terminal', 'outro']); for (const type of establishmentTypes) expect(establishmentSchema.safeParse({ ...valid, type }).success).toBe(true); expect(establishmentSchema.safeParse({ ...valid, type: 'Restaurante' }).success).toBe(false); });
  it('aceita capacidade de 1 a 100.000', () => { expect(analysisInputSchema.safeParse({ type: 'bar', capacity: 1 }).success).toBe(true); expect(analysisInputSchema.safeParse({ type: 'bar', capacity: 100000 }).success).toBe(true); });
  it('rejeita capacidade vazia, nula, fracionada ou acima de 100.000', () => { for (const capacity of ['', 0, -1, 1.5, 100001, 'abc']) expect(analysisInputSchema.safeParse({ type: 'bar', capacity }).success).toBe(false); });
  it('exige nome, bairro e cidade', () => { for (const key of ['name', 'neighborhood', 'city']) expect(establishmentSchema.safeParse({ ...valid, [key]: ' ' }).success).toBe(false); });
});
describe('Contrato de resultados', () => {
  const response = { people_count: 45, capacity: 100, occupancy_percentage: 45, occupancy_category: 'Moderada', remaining_capacity_estimate: 55, establishment_type: 'restaurante', detections: [{ box: [1, 2, 3, 4], score: 0.9 }], annotated_image_base64: 'iVBORw0KGgo=', image_width: 640, image_height: 480, model: 'fasterrcnn_resnet50_fpn_v2', notice: 'Estimativa visual.' };
  it('aceita a resposta da API', () => { expect(analysisResponseSchema.safeParse(response).success).toBe(true); });
  it('não aceita uma resposta vazia como resultado', () => { expect(analysisResponseSchema.safeParse({}).success).toBe(false); });
  it('rejeita capacidade restante negativa', () => { expect(analysisResponseSchema.safeParse({ ...response, remaining_capacity_estimate: -5 }).success).toBe(false); });
  it('aceita percentual acima de 100%', () => { expect(analysisResponseSchema.safeParse({ ...response, people_count: 120, occupancy_percentage: 120, occupancy_category: 'Alta', remaining_capacity_estimate: 0 }).success).toBe(true); });
  it('rejeita Base64 inválido', () => { expect(analysisResponseSchema.safeParse({ ...response, annotated_image_base64: '<script>' }).success).toBe(false); });
  it('converte Base64 em imagem exibível', () => { expect(base64ToDataUrl('iVBORw0KGgo=')).toBe('data:image/png;base64,iVBORw0KGgo='); expect(base64ToDataUrl('/9j/4AAQ')).toBe('data:image/jpeg;base64,/9j/4AAQ'); expect(base64ToDataUrl('data:image/webp;base64,UklGR')).toBe('data:image/webp;base64,UklGR'); });
});
