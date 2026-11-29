import { createFileRoute, Link } from '@tanstack/react-router';
import { Camera, Compass, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const Route = createFileRoute('/explorar')({
  head: () => ({ meta: [
    { title: 'Explorar locais — Lotômetro' },
    { name: 'description', content: 'Em breve: pesquise estabelecimentos e compare estimativas de lotação enviadas pela comunidade.' },
    { property: 'og:title', content: 'Explorar locais — Lotômetro' },
    { property: 'og:description', content: 'A consulta colaborativa de lotação estará disponível em uma próxima etapa.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }), component: Explore,
});

function Explore() {
  return <><div className="eyebrow"><Compass size={14}/>Consulta colaborativa</div><h1 className="page-title">Explorar locais</h1><p className="page-description">Pesquise estabelecimentos, compare a ocupação estimada e veja a data e o horário do último registro.</p>
    <div className="relative mt-7 max-w-xl"><Search size={16} className="absolute left-3 top-3.5 text-muted-foreground"/><Input className="field-control pl-9" placeholder="Pesquisar por nome ou bairro" disabled aria-label="Pesquisa de estabelecimentos (indisponível)"/></div>
    <div className="placeholder-panel"><div><Compass className="mx-auto mb-4 text-primary" size={30}/><h2 className="text-lg font-bold">Ainda não há registros compartilhados</h2><p className="mx-auto mb-5 mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">A consulta colaborativa estará disponível em uma próxima etapa. Por enquanto, cada análise fica apenas na página de quem a realizou.</p><Button asChild><Link to="/registrar"><Camera/>Registrar local</Link></Button></div></div></>;
}
