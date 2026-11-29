import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowRight, Building2, ImagePlus, LoaderCircle, LockKeyhole, ScanLine, Upload, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { establishmentSchema, establishmentTypeOptions, validatePhoto } from './validation';
import { analyzePhoto, isApiConfigured } from './api';
import { useAnalysis } from './context';

export function AnalysisForm() {
  const navigate = useNavigate();
  const { setAnalysis } = useAnalysis();
  const [type, setType] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => { if (!photo) { setPreview(null); return; } const url = URL.createObjectURL(photo); setPreview(url); return () => URL.revokeObjectURL(url); }, [photo]);
  useEffect(() => () => controller.current?.abort(), []);
  function choosePhoto(file?: File) {
    if (loading || !file) return;
    const error = validatePhoto(file);
    setErrors(previous => ({ ...previous, photo: error ?? '' }));
    setApiError('');
    setPhoto(error ? null : file);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setApiError('');
    const values = new FormData(event.currentTarget);
    const parsed = establishmentSchema.safeParse({ name: values.get('name'), address: values.get('address') ?? '', neighborhood: values.get('neighborhood'), city: values.get('city'), capacity: values.get('capacity'), type });
    const nextErrors: Record<string, string> = {};
    if (!parsed.success) for (const issue of parsed.error.issues) { const key = String(issue.path[0]); nextErrors[key] ??= issue.message; }
    if (!photo) nextErrors['photo'] = 'Selecione uma fotografia do estabelecimento.';
    else { const error = validatePhoto(photo); if (error) nextErrors['photo'] = error; }
    setErrors(nextErrors);
    if (!parsed.success || !photo || Object.keys(nextErrors).length > 0) return;
    if (!isApiConfigured()) { setApiError('A API de análise ainda não está configurada. Seus dados não foram enviados e nenhuma análise foi realizada.'); return; }
    setLoading(true);
    const activeController = new AbortController(); controller.current = activeController;
    try {
      const result = await analyzePhoto({ input: { type: parsed.data.type, capacity: parsed.data.capacity }, photo }, activeController.signal);
      if (activeController.signal.aborted) return;
      setAnalysis({ establishment: parsed.data, result, originalImageUrl: URL.createObjectURL(photo), analyzedAt: new Date().toISOString() });
      await navigate({ to: '/resultados' });
    } catch (error) { if (!activeController.signal.aborted) setApiError(error instanceof Error ? error.message : 'Não foi possível concluir a análise. Tente novamente.'); }
    finally { setLoading(false); controller.current = null; }
  }
  const fieldError = (key: string) => errors[key] ? <p id={`${key}-error`} className="field-error">{errors[key]}</p> : null;
  return <form className="form-panel" onSubmit={submit} noValidate aria-busy={loading}>
    <div className="panel-heading"><h2 className="section-heading"><Building2 size={19} className="text-primary"/>Dados do estabelecimento</h2><p className="mt-2 text-xs text-muted-foreground">Identifique o local visitado. Somente a fotografia, o tipo e a capacidade são enviados para análise; a localização fica nesta página.</p></div>
    <fieldset className="form-body" disabled={loading}>
      <div className="form-grid">
        <div className="col-span-full"><label className="field-label" htmlFor="name">Nome do estabelecimento <span className="text-primary">*</span></label><Input className="field-control" id="name" name="name" placeholder="Ex.: Restaurante Central" maxLength={100} aria-invalid={Boolean(errors['name'])} aria-describedby={errors['name'] ? 'name-error' : undefined}/>{fieldError('name')}</div>
        <div className="col-span-full"><label className="field-label" htmlFor="address">Endereço ou localização <span className="text-xs font-normal text-muted-foreground">(opcional)</span></label><Input className="field-control" id="address" name="address" placeholder="Ex.: Rua das Flores, 120" maxLength={150} aria-invalid={Boolean(errors['address'])} aria-describedby={errors['address'] ? 'address-error' : undefined}/>{fieldError('address')}</div>
        <div><label className="field-label" htmlFor="neighborhood">Bairro <span className="text-primary">*</span></label><Input className="field-control" id="neighborhood" name="neighborhood" placeholder="Ex.: Centro" maxLength={100} aria-invalid={Boolean(errors['neighborhood'])} aria-describedby={errors['neighborhood'] ? 'neighborhood-error' : undefined}/>{fieldError('neighborhood')}</div>
        <div><label className="field-label" htmlFor="city">Cidade <span className="text-primary">*</span></label><Input className="field-control" id="city" name="city" placeholder="Ex.: São Paulo" maxLength={100} aria-invalid={Boolean(errors['city'])} aria-describedby={errors['city'] ? 'city-error' : undefined}/>{fieldError('city')}</div>
        <div><label className="field-label" htmlFor="type">Tipo de estabelecimento <span className="text-primary">*</span></label><Select value={type} onValueChange={setType} disabled={loading}><SelectTrigger id="type" className="field-control" aria-invalid={Boolean(errors['type'])} aria-describedby={errors['type'] ? 'type-error' : undefined}><SelectValue placeholder="Selecione o tipo"/></SelectTrigger><SelectContent>{establishmentTypeOptions.map(item => <SelectItem value={item.value} key={item.value}>{item.label}</SelectItem>)}</SelectContent></Select>{fieldError('type')}</div>
        <div><label className="field-label" htmlFor="capacity">Capacidade máxima <span className="text-primary">*</span></label><div className="relative"><Input className="field-control pr-24" id="capacity" name="capacity" type="number" placeholder="Ex.: 100" min={1} max={100000} step={1} aria-invalid={Boolean(errors['capacity'])} aria-describedby={errors['capacity'] ? 'capacity-error' : 'capacity-hint'}/><span className="absolute right-3 top-3 text-xs text-muted-foreground">pessoas</span></div><p id="capacity-hint" className="mt-2 text-xs text-muted-foreground">De 1 a 100.000 pessoas.</p>{fieldError('capacity')}</div>
      </div>
      <div className="mt-7 border-t border-border pt-6"><h3 className="section-heading text-[15px]"><ImagePlus size={18} className="text-primary"/>Fotografia do local <span className="text-sm text-primary">*</span></h3><p className="mb-4 mt-2 text-xs text-muted-foreground">Escolha uma imagem nítida com boa visão do ambiente.</p>
        <input ref={input} className="sr-only" type="file" id="photo" aria-label="Fotografia do local" accept="image/jpeg,image/png,image/webp" onChange={event => { choosePhoto(event.target.files?.[0]); event.target.value = ''; }} aria-describedby="photo-hint photo-error"/>
        {photo && preview ? <div className="rounded-md border border-border bg-background p-3"><img src={preview} alt="Fotografia selecionada, ainda não analisada" className="upload-thumbnail" onError={() => { setPhoto(null); setErrors(previous => ({ ...previous, photo: 'Não foi possível abrir a imagem. Escolha outro arquivo.' })); }}/><div className="mt-3 flex items-center justify-between gap-3"><div className="min-w-0"><p className="truncate text-xs font-semibold">{photo.name}</p><p className="mt-1 text-[11px] text-muted-foreground">{(photo.size / 1024 / 1024).toFixed(2).replace('.', ',')} MB · Não analisada</p></div><Button type="button" variant="ghost" size="icon" aria-label="Remover fotografia" title="Remover fotografia" onClick={() => setPhoto(null)}><X/></Button></div></div> : <Button type="button" variant="ghost" className="upload-zone whitespace-normal" data-drag={dragging} onClick={() => input.current?.click()} onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={event => { event.preventDefault(); setDragging(false); choosePhoto(event.dataTransfer.files[0]); }}><span className="upload-icon"><Upload size={21}/></span><span className="text-sm font-medium"><span className="text-secondary-foreground">Clique para enviar</span> ou arraste a imagem</span><span id="photo-hint" className="text-xs font-normal text-muted-foreground">JPEG, PNG ou WebP · Até 10 MB</span></Button>}
        {fieldError('photo')}
      </div>
      {apiError && <div role="alert" className="mt-5 flex gap-2 rounded-md border border-destructive/20 bg-destructive/5 p-3 text-xs leading-relaxed text-destructive"><AlertCircle size={17} className="shrink-0"/>{apiError}</div>}
      <Button className="submit-button mt-6" type="submit" disabled={loading}>{loading ? <><LoaderCircle className="animate-spin"/>Analisando fotografia…</> : <><ScanLine/>Analisar fotografia<ArrowRight className="ml-auto"/></>}</Button>
      <p role="status" className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10px] leading-relaxed text-muted-foreground"><LockKeyhole size={11}/>{loading ? 'Aguardando resposta da API. Nenhum resultado disponível ainda.' : 'A fotografia será enviada apenas ao solicitar a análise.'}</p>
    </fieldset>
  </form>;
}
