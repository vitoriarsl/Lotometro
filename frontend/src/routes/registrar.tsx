import { createFileRoute } from '@tanstack/react-router';
import { Camera, ChartNoAxesCombined, CircleHelp, Info, ScanLine, Sparkles } from 'lucide-react';
import { AnalysisForm } from '@/features/analysis/analysis-form';
import { Workflow } from '@/features/analysis/app-shell';
import { isApiConfigured } from '@/features/analysis/api';
import restaurantAsset from '@/assets/restaurant.asset.json';

export const Route = createFileRoute('/registrar')({
  head: () => ({ meta: [
    { title: 'Registrar um local — Lotômetro' },
    { name: 'description', content: 'Contribua com uma fotografia de um estabelecimento e receba uma estimativa visual da ocupação.' },
    { property: 'og:title', content: 'Registrar um local — Lotômetro' },
    { property: 'og:description', content: 'Envie uma fotografia, informe o tipo e a capacidade do local e veja a ocupação estimada.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
    { property: 'og:image', content: restaurantAsset.url }, { name: 'twitter:image', content: restaurantAsset.url },
  ] }), component: Register,
});
function Register() {
  return <><div className="eyebrow"><ScanLine size={14}/>Contribuir com uma fotografia</div><h1 className="page-title">Registrar um local</h1><p className="page-description">Compartilhe uma fotografia de um estabelecimento e contribua com uma estimativa de ocupação.</p><Workflow/>
    <div className="analysis-layout"><AnalysisForm/><aside className="pt-1">
      <div className="relative"><img src={restaurantAsset.url} className="photo-story" alt="Interior de restaurante com mesas e cadeiras; fotografia ilustrativa, sem análise"/><span className="story-tag absolute bottom-3 left-3"><Camera size={12}/>Imagem ilustrativa · Não analisada</span></div>
      <h2 className="mt-6 text-xl font-bold">Uma foto. Mais clareza.</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Informação para olhar o seu espaço<br className="hidden lg:block"/> de um jeito diferente.</p>
      <div className="mt-6 border-t border-border pt-5"><h3 className="flex items-center gap-2 text-xs font-semibold"><CircleHelp size={14}/>Da fotografia ao resultado</h3>
        {[{ icon: Camera, title: 'Registre o ambiente', text: 'Uma imagem ampla e bem iluminada ajuda a mostrar o espaço.' }, { icon: ScanLine, title: 'Solicite a análise', text: 'O modelo Faster R-CNN identifica as pessoas visíveis na fotografia.' }, { icon: ChartNoAxesCombined, title: 'Veja a ocupação estimada', text: 'Compare a contagem estimada com a capacidade informada.' }].map(({ icon: Icon, title, text }, index) => <div className="guide-step" key={title}><span className="guide-icon"><Icon size={17}/></span><div><h4 className="text-xs font-semibold"><span className="mr-1 text-muted-foreground">0{index + 1}.</span> {title}</h4><p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{text}</p></div></div>)}
      </div>
      <div className="integration-notice"><Info size={17} className="mt-0.5 shrink-0 text-primary"/><div><p className="font-semibold text-foreground">{isApiConfigured() ? 'Resultados baseados na fotografia' : 'Serviço de análise não conectado'}</p><p className="mt-1">{isApiConfigured() ? 'A fotografia será enviada ao serviço de análise. Os resultados só serão exibidos após uma resposta válida.' : 'A integração com a API está em preparação. Nenhuma contagem é realizada enquanto o serviço não estiver conectado.'}</p></div></div>
      <p className="mt-4 flex items-center gap-1.5 text-[10px] text-muted-foreground"><Sparkles size={12}/>Estimativa visual; não representa uma medição oficial de ocupação.</p>
    </aside></div></>;
}
