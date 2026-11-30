import { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Brand } from './Brand';
import symbol from '../assets/reticula-symbol.png';

export function SignupFrame({children,onBack,step=1}:{children:ReactNode;onBack:()=>void;step?:number}) {
  return <main className="r-enroll"><header className="r-enroll-header"><Brand/><button className="r-link" onClick={onBack}><ArrowLeft size={17}/> Voltar ao login</button></header><div className="r-enroll-layout">
    <aside className="r-enroll-poster"><span className="r-eyebrow">SALVADOR · BAHIA · 71</span><h1>Todo traço <br/>começa com <br/><em>um ponto.</em></h1><p>O próximo pode ser você. Entre na rede de quem cria, lê e faz a cena acontecer.</p><div className="r-enroll-art" aria-hidden="true"><img src={symbol} alt=""/><span>SEU LUGAR<br/>NA CENA.</span></div><div className="r-enroll-manifest"><span>01 / CRIAR</span><span>02 / CONECTAR</span><span>03 / PUBLICAR</span></div></aside>
    <section className="r-enroll-main"><div className="r-enroll-title"><span className="r-eyebrow">FAÇA PARTE DA RETÍCULA</span><h2>{step===2?'Mostre sua identidade.':'Seu primeiro capítulo.'}</h2><p>{step===2?'Escolha como quer participar e dê um rosto ao seu perfil.':'Crie sua conta e encontre seu lugar na comunidade.'}</p></div><ol className="r-enroll-steps" aria-label="Etapas do cadastro"><li aria-current={step===1?'step':undefined}><b>{step>1?'✓':'01'}</b><span>Sua conta<small>Dados de acesso</small></span></li><li aria-current={step===2?'step':undefined}><b>02</b><span>Seu perfil<small>Identidade na rede</small></span></li></ol>{children}</section>
  </div><footer className="r-enroll-footer">CADA PONTO CONSTRÓI UMA HISTÓRIA.<span>RETÍCULA 71 / CRIAÇÃO INDEPENDENTE</span></footer></main>;
}
