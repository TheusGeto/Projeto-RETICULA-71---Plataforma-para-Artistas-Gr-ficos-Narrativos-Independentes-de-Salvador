import { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
export function SectionHeading({ title, subtitle, eyebrow = 'CADA PONTO CONSTRÓI UMA HISTÓRIA / 71', onBack, actions }: { title: string; subtitle?: string; eyebrow?: string; onBack?: () => void; actions?: ReactNode }) {
  return <header className="r-section-heading"><div className="r-section-topline"><span className="r-eyebrow">{eyebrow}</span>{onBack && <button className="r-link" onClick={onBack}><ArrowLeft size={18}/> Voltar</button>}</div><div className="r-section-title"><div><h1>{title}<span>.</span></h1>{subtitle && <p>{subtitle}</p>}</div>{actions && <div className="r-actions">{actions}</div>}</div></header>;
}
