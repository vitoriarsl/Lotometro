import { Link } from '@tanstack/react-router';
import { AlertTriangle, ArrowRight, Building2, ChartNoAxesCombined, Cpu, ImageOff, Info, MapPin, ScanLine, Users, Armchair, Percent, Image as ImageIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAnalysis } from './context';
import { Workflow } from './app-shell';
import { base64ToDataUrl, establishmentTypeLabel } from './validation';

export function ResultsView() {
  const { analysis, setAnalysis } = useAnalysis();
  const [imageError, setImageError] = useState(false);
  const image = useMemo(() => analysis ? base64ToDataUrl(analysis.result.annotated_image_base64) : null, [analysis]);
  const newAnalysis = <Button asChild><Link to="/registrar" onClick={() => setAnalysis(null)}><ScanLine/>Registrar outro local<ArrowRight/></Link></Button>;
  if (!analysis || !image) return <><div className="eyebrow"><ChartNoAxesCombined size={14}/>Estimativa de lotação</div><h1 className="page-title">Resultado da contribuição</h1><p className="page-description">O resultado aparece aqui depois que uma fotografia é analisada.</p><Workflow result/>
    <div className="empty-result"><div className="mx-auto mb-6 grid size-16 place-items-center rounded-lg bg-secondary text-primary"><ChartNoAxesCombined size={30}/></div><h2 className="text-xl font-bold">Nenhuma análise realizada</h2><p className="mx-auto mb-6 mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">Os resultados estarão disponíveis após o envio de uma fotografia e uma resposta válida da API. Não há contagens ou estimativas para exibir.</p>{newAnalysis}</div></>;
  const { result, establishment } = analysis;
  const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  const exceeded = result.people_count > result.capacity;
  const stats = [
    { label: 'Pessoas detectadas', value: format.format(result.people_count), icon: Users, highlight: true },
    { label: 'Ocupação estimada', value: `${format.format(result.occupancy_percentage)}%`, icon: Percent, highlight: true },
    { label: 'Capacidade máxima', value: `${format.format(result.capacity)}`, icon: Building2, highlight: false },
    { label: 'Capacidade restante estimada', value: format.format(result.remaining_capacity_estimate), icon: Armchair, highlight: false },
  ];
  const location = [establishment.address, establishment.neighborhood, establishment.city].filter(Boolean).join(' · ');
  const when = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(analysis.analyzedAt));
  return <><div className="flex flex-wrap items-center justify-between gap-4"><div><div className="eyebrow"><ChartNoAxesCombined size={14}/>Análise concluída · {when}</div><h1 className="page-title">{establishment.name}</h1><p className="page-description flex items-center gap-1.5"><MapPin size={15}/>{location} · {establishmentTypeLabel(result.establishment_type)}</p></div>{newAnalysis}</div><Workflow result/>
    <div className="result-grid">{stats.map(({ label, value, icon: Icon, highlight }) => <div key={label} className="stat-item" data-highlight={highlight}><p className="flex items-center gap-2 text-xs text-muted-foreground"><Icon size={15}/>{label}</p><p className="stat-value">{value}</p>{label === 'Capacidade máxima' && <p className="mt-1 text-[11px] text-muted-foreground">pessoas</p>}</div>)}</div>
    {exceeded && <div role="alert" className="mb-6 flex gap-2 rounded-md border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"><AlertTriangle size={18} className="shrink-0"/>A quantidade detectada ultrapassa a capacidade informada de {format.format(result.capacity)} pessoas.</div>}
    <section className="result-section"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="section-heading">Categoria de ocupação</h2><span className={`rounded-md px-3 py-1 text-xs font-semibold ${result.occupancy_category === 'Alta' ? 'bg-destructive/10 text-destructive' : result.occupancy_category === 'Moderada' ? 'bg-warning-surface text-warning' : 'bg-secondary text-secondary-foreground'}`}>{result.occupancy_category}</span></div><progress className="occupancy-progress" max={100} value={Math.min(result.occupancy_percentage, 100)} aria-label="Percentual de ocupação"/><div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>0%</span><span>{format.format(result.occupancy_percentage)}% de ocupação{exceeded ? ' · capacidade excedida' : ''}</span><span>100%</span></div>
      <p className="mt-3 text-xs text-muted-foreground">Categoria definida pela API: Baixa abaixo de 40%, Moderada de 40% a menos de 75% e Alta a partir de 75%.</p></section>
    <section className="result-section"><h2 className="section-heading"><ImageIcon size={19}/>Fotografia analisada</h2><p className="mb-5 mt-2 text-xs text-muted-foreground">Imagem processada pela API, com {format.format(result.detections.length)} {result.detections.length === 1 ? 'detecção identificada' : 'detecções identificadas'}, valores de confiança e pixelização da região superior de cada caixa · {result.image_width} × {result.image_height} px.</p>
      {imageError ? <div role="alert" className="empty-image"><div className="text-center"><ImageOff className="mx-auto mb-3 text-muted-foreground"/><p className="text-sm">Não foi possível exibir a imagem processada retornada pela API.</p></div></div> : <img src={image} width={result.image_width} height={result.image_height} className="block h-auto w-full max-w-3xl rounded-md" alt={`Fotografia processada de ${establishment.name} com ${result.people_count} pessoas detectadas`} onError={() => setImageError(true)}/>}
    </section>
    <section className="result-section grid gap-4 sm:grid-cols-2"><div className="info-card"><h3 className="flex items-center gap-2 text-sm font-semibold"><Cpu size={16}/>Modelo utilizado</h3><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{result.model}</p></div><div className="info-card"><h3 className="flex items-center gap-2 text-sm font-semibold"><Info size={16}/>Aviso da API</h3><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{result.notice}</p></div></section>
    <p className="text-xs text-muted-foreground">Este resultado fica apenas nesta página e não é compartilhado com outras pessoas.</p></>;
}
