import { Link } from '@tanstack/react-router';
import { Camera, Compass, House, Info, Map as MapIcon, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';

export function AppShell({ children }: { children: ReactNode }) {
  return <div className="app-shell">
    <header className="app-header"><div className="page-container header-inner">
      <Link to="/" className="brand" aria-label="Lotômetro — início"><svg className="brand-symbol" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M10 4H6a2 2 0 0 0-2 2v4M26 4h4a2 2 0 0 1 2 2v4M4 26v4a2 2 0 0 0 2 2h4M32 26v4a2 2 0 0 1-2 2h-4" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round"/><path d="M11 24v-7m7 7V11m7 13V15" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></svg>Lotômetro<span className="text-primary">.</span></Link>
      <nav className="main-nav" aria-label="Navegação principal"><Link to="/" className="nav-link" activeProps={{ 'data-active': 'true' }} activeOptions={{ exact: true }}><House size={16}/>Início</Link><Link to="/registrar" className="nav-link" activeProps={{ 'data-active': 'true' }}><Camera size={16}/>Registrar</Link><Link to="/explorar" className="nav-link" activeProps={{ 'data-active': 'true' }}><Compass size={16}/>Explorar</Link><Link to="/mapa" className="nav-link" activeProps={{ 'data-active': 'true' }}><MapIcon size={16}/>Mapa</Link><Link to="/sobre" className="nav-link" activeProps={{ 'data-active': 'true' }}><Info size={16}/>Sobre</Link></nav>
    </div></header>
    <main className="main-content page-container">{children}</main>
    <footer className="app-footer"><div className="page-container flex flex-wrap items-center justify-between gap-3"><span><strong className="font-semibold text-foreground">Lotômetro</strong><span className="mx-2 text-border">/</span>Informação colaborativa sobre a lotação dos lugares.</span><span className="flex items-center gap-1.5"><ShieldCheck size={13}/>Sem armazenamento de fotografias nesta interface</span></div></footer>
  </div>;
}
export function Workflow({ result = false }: { result?: boolean }) {
  return <div className="workflow" aria-label="Etapas da análise"><span className={`step-number ${result ? '' : 'step-current'}`}>1</span><span className={result ? 'text-muted-foreground' : 'font-semibold'}>Registrar</span><span className="step-divider"/><span className={`step-number ${result ? 'step-current' : ''}`}>2</span><span className={result ? 'font-semibold' : 'text-muted-foreground'}>Resultado</span></div>;
}
