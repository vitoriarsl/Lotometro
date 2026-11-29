import { z } from 'zod';

/** Labels shown in the UI mapped to the exact values accepted by the API (main.py). */
export const establishmentTypeOptions = [
  { value: 'restaurante', label: 'Restaurante' }, { value: 'academia', label: 'Academia' },
  { value: 'hospital', label: 'Hospital' }, { value: 'banco', label: 'Banco' },
  { value: 'bar', label: 'Bar' }, { value: 'evento', label: 'Evento' },
  { value: 'terminal', label: 'Terminal' }, { value: 'outro', label: 'Outro' },
] as const;
export const establishmentTypes = ['restaurante', 'academia', 'hospital', 'banco', 'bar', 'evento', 'terminal', 'outro'] as const;
export function establishmentTypeLabel(value: string): string { return establishmentTypeOptions.find(option => option.value === value)?.label ?? value; }
export const MAX_CAPACITY = 100000;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const text = (label: string) => z.string().trim().min(2, `Informe ${label} com pelo menos 2 caracteres.`).max(100, 'Use até 100 caracteres.');
/** Location stays as interface metadata; it is never sent to /analyze. */
export const locationSchema = z.object({
  name: text('um nome'),
  address: z.string().trim().max(150, 'Use até 150 caracteres.'),
  neighborhood: text('um bairro'),
  city: text('uma cidade'),
});
export const analysisInputSchema = z.object({
  type: z.enum(establishmentTypes, { error: 'Selecione o tipo de estabelecimento.' }),
  capacity: z.preprocess(value => (value === '' || value === null ? undefined : value), z.coerce.number({ error: 'Informe a capacidade máxima.' }).int('Informe uma capacidade inteira.').min(1, 'A capacidade deve ser de pelo menos 1 pessoa.').max(MAX_CAPACITY, 'A capacidade máxima é de 100.000 pessoas.')),
});
export const establishmentSchema = locationSchema.extend(analysisInputSchema.shape);

export function validatePhoto(file: Pick<File, 'size' | 'type'>): string | null {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) return 'Formato não permitido. Envie uma imagem JPEG, PNG ou WebP.';
  if (file.size === 0) return 'A imagem está vazia. Escolha outro arquivo.';
  if (file.size > MAX_FILE_BYTES) return 'A imagem deve ter no máximo 10 MB.';
  return null;
}

const base64Image = z.string().trim().min(1).refine(value => /^(data:image\/(jpeg|png|webp);base64,)?[A-Za-z0-9+/\s]+=*$/.test(value), 'Imagem Base64 inválida.');
export const analysisResponseSchema = z.object({
  people_count: z.number().int().nonnegative(),
  capacity: z.number().int().positive(),
  occupancy_percentage: z.number().nonnegative().finite(),
  occupancy_category: z.enum(['Baixa', 'Moderada', 'Alta']),
  remaining_capacity_estimate: z.number().int().nonnegative(),
  establishment_type: z.string(),
  detections: z.array(z.record(z.string(), z.unknown())),
  annotated_image_base64: base64Image,
  image_width: z.number().int().positive(),
  image_height: z.number().int().positive(),
  model: z.string(),
  notice: z.string(),
});

/** Converts the API Base64 payload into a browser-displayable data URL. */
export function base64ToDataUrl(value: string): string {
  const clean = value.trim();
  if (clean.startsWith('data:image/')) return clean.replace(/\s/g, '');
  const raw = clean.replace(/\s/g, '');
  const mime = raw.startsWith('iVBOR') ? 'image/png' : raw.startsWith('UklGR') ? 'image/webp' : 'image/jpeg';
  return `data:${mime};base64,${raw}`;
}
