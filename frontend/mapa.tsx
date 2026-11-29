import { createFileRoute } from '@tanstack/react-router';
import { Map as MapIcon, MapPin } from 'lucide-react';

export const Route = createFileRoute('/mapa')({
  head: () => ({ meta: [
    { title: 'Mapa de lotação — Lotômetro' },
    { name: 'description', content: 'Em breve: visualize no mapa as estimativas de lotação dos estabelecimentos.' },
    { property: 'og:title', content: 'Mapa de lotação — Lotômetro' },
    { property: 'og:description', content: 'A visualização geográfica dos locais estará disponível em uma próxima etapa.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }), component: MapPage,
});

function MapPage() {
  return <><div className="eyebrow"><MapIcon size={14}/>Visualização geográfica</div><h1 className="page-title">Mapa</h1><p className="page-description">Veja onde estão os locais registrados e a ocupação estimada de cada um.</p>
    <div className="placeholder-panel"><div><MapPin className="mx-auto mb-4 text-primary" size={30}/><h2 className="text-lg font-bold">Mapa em preparação</h2><p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">O mapa será ativado quando os registros dos estabelecimentos, com suas localizações, passarem a ser armazenados. Nenhum local é exibido até lá.</p></div></div></>;
}
