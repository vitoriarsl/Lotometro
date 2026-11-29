import type { z } from 'zod';
import type { analysisInputSchema, analysisResponseSchema, establishmentSchema, locationSchema } from './validation';

export type EstablishmentLocation = z.infer<typeof locationSchema>;
export type AnalysisInput = z.infer<typeof analysisInputSchema>;
export type Establishment = z.infer<typeof establishmentSchema>;
export type AnalysisResponse = z.infer<typeof analysisResponseSchema>;
export type AnalysisRequest = { input: AnalysisInput; photo: File };
/** Shape prepared for a future shared-records persistence layer. */
export type CompletedAnalysis = { establishment: Establishment; result: AnalysisResponse; originalImageUrl: string; analyzedAt: string };
