import { createFileRoute } from '@tanstack/react-router';
import { Cpu, Info, ShieldAlert, TriangleAlert } from 'lucide-react';

export const Route = createFileRoute('/sobre')({
  head: () => ({ meta: [
    { title: 'Sobre o Lotômetro — Tecnologia e limitações' },
    { name: 'description', content: 'Como o Lotômetro estima a ocupação com Faster R-CNN ResNet-50 FPN v2 e quais são os limites da análise.' },
    { property: 'og:title', content: 'Sobre o Lotômetro — Tecnologia e limitações' },
    { property: 'og:description', content: 'Detecção de pessoas em fotografias com um modelo pré-treinado no COCO, com transparência sobre suas limitações.' },
    { property: 'og:type', content: 'article' }, { name: 'twitter:card', content: 'summary' },
  ] }), component: About,
});

const notDetermined = ['A identidade das pessoas.', 'O tempo de permanência no estabelecimento.', 'A movimentação de entrada e saída.', 'A ocupação em tempo real.', 'A quantidade de pessoas que não aparecem na imagem.'];
const limits = ['Oclusões.', 'Distância das pessoas em relação à câmera.', 'Iluminação.', 'Densidade da cena.', 'Qualidade e enquadramento da fotografia.'];

function About() {
  return <><div className="eyebrow"><Info size={14}/>Como funciona</div><h1 className="page-title">Sobre o Lotômetro</h1><p className="page-description">O Lotômetro reúne fotografias enviadas por quem visita os lugares para estimar a ocupação de estabelecimentos e ajudar outras pessoas a escolherem onde ir.</p>
    <div className="feature-grid">
      <section className="feature-card"><span className="guide-icon"><Cpu size={18}/></span><h2 className="text-lg font-bold">Tecnologia</h2><p className="text-sm leading-relaxed text-muted-foreground">A análise utiliza o modelo Faster R-CNN ResNet-50 FPN v2, com pesos pré-treinados no conjunto COCO, para identificar as pessoas visíveis em cada fotografia. O percentual compara essa contagem com a capacidade máxima informada.</p></section>
      <section className="feature-card"><span className="guide-icon"><ShieldAlert size={18}/></span><h2 className="text-lg font-bold">O que a análise não determina</h2><ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{notDetermined.map(item => <li key={item}>{item}</li>)}</ul></section>
      <section className="feature-card"><span className="guide-icon"><TriangleAlert size={18}/></span><h2 className="text-lg font-bold">Limitações da estimativa</h2><ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{limits.map(item => <li key={item}>{item}</li>)}</ul></section>
      <section className="feature-card"><span className="guide-icon"><Info size={18}/></span><h2 className="text-lg font-bold">Aviso</h2><p className="text-sm leading-relaxed text-muted-foreground">Estimativa visual, sujeita a falhas por oclusão, distância, iluminação e densidade da cena. Não representa uma medição oficial de ocupação.</p></section>
    </div></>;
}
