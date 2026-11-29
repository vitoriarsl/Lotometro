import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, Camera, Compass, Info, ScanLine, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import restaurantImage from '../assets/lotometro-restaurant.png';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Lotômetro — Descubra a lotação dos lugares' },
    { name: 'description', content: 'Consulte a ocupação de estabelecimentos e contribua com fotografias para gerar estimativas de lotação.' },
    { property: 'og:title', content: 'Lotômetro — Descubra a lotação dos lugares' },
    { property: 'og:description', content: 'Informação colaborativa para ajudar as pessoas a escolherem onde ir.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
    { property: 'og:image', content: restaurantImage }, { name: 'twitter:image', content: restaurantImage },
  ] }), component: Home,
});

function Home() {
  return <>
    <div className="analysis-layout items-center"><div><div className="eyebrow"><Users size={14}/>Plataforma colaborativa</div><h1 className="page-title">Lotômetro: descubra a lotação dos lugares</h1><p className="page-description">Consulte a ocupação de estabelecimentos e contribua com fotografias para gerar estimativas de lotação. Informação colaborativa para ajudar as pessoas a escolherem onde ir.</p></div>
      <div className="relative"><img src={restaurantImage} className="photo-story" alt="Interior de restaurante com mesas e cadeiras; fotografia ilustrativa, sem análise"/><span className="story-tag absolute bottom-3 left-3"><Camera size={12}/>Imagem ilustrativa · Não analisada</span></div></div>
    <div className="feature-grid">
      <section className="feature-card"><span className="guide-icon"><ScanLine size={18}/></span><h2 className="text-xl font-bold">Registrar uma fotografia</h2><p className="text-sm leading-relaxed text-muted-foreground">Compartilhe uma fotografia de um estabelecimento e contribua com uma estimativa de ocupação.</p><Button asChild className="self-start"><Link to="/registrar"><Camera/>Registrar local<ArrowRight/></Link></Button></section>
      <section className="feature-card"><span className="guide-icon"><Compass size={18}/></span><h2 className="text-xl font-bold">Consultar locais</h2><p className="text-sm leading-relaxed text-muted-foreground">Descubra informações sobre a ocupação dos estabelecimentos e consulte os registros disponíveis.</p><div className="pending-notice"><Info size={15} className="mt-0.5 shrink-0"/>A consulta colaborativa estará disponível em uma próxima etapa, quando os registros passarem a ser armazenados e compartilhados.</div><Button asChild variant="outline" className="self-start"><Link to="/explorar"><Compass/>Explorar locais<ArrowRight/></Link></Button></section>
    </div>
    <p className="mt-8 text-xs text-muted-foreground">As estimativas são visuais e baseadas em uma fotografia; não representam uma medição oficial de ocupação.</p>
  </>;
}
