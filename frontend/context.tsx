import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { CompletedAnalysis } from './types';

const AnalysisContext = createContext<{ analysis: CompletedAnalysis | null; setAnalysis: (value: CompletedAnalysis | null) => void } | null>(null);
export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [analysis, setAnalysis] = useState<CompletedAnalysis | null>(null);
  const image = useRef<string | null>(null);
  useEffect(() => {
    if (image.current && image.current !== analysis?.originalImageUrl) URL.revokeObjectURL(image.current);
    image.current = analysis?.originalImageUrl ?? null;
  }, [analysis]);
  useEffect(() => () => { if (image.current) URL.revokeObjectURL(image.current); }, []);
  return <AnalysisContext.Provider value={{ analysis, setAnalysis }}>{children}</AnalysisContext.Provider>;
}
export function useAnalysis() {
  const context = useContext(AnalysisContext);
  if (!context) throw new Error('O contexto de análise não está disponível.');
  return context;
}
