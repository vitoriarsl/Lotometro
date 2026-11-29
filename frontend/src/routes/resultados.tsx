import { createFileRoute } from '@tanstack/react-router';
import { ResultsView } from '@/features/analysis/results-view';
export const Route = createFileRoute('/resultados')({
  head: () => ({ meta: [
    { title: 'Resultados da análise — Lotômetro' },
    { name: 'description', content: 'Consulte a contagem de pessoas, a ocupação estimada e a fotografia da análise realizada com o Lotômetro.' },
    { property: 'og:title', content: 'Resultados da análise — Lotômetro' },
    { property: 'og:description', content: 'Resultados de ocupação baseados exclusivamente em uma resposta válida da API de análise.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }), component: ResultsView,
});
