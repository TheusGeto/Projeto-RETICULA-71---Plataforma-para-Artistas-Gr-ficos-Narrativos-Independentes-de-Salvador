import { useState } from 'react';
import { User } from '../App';
export function ShareProfile({user,onBack}:{user:User;onBack:()=>void}){
 const [copied,setCopied]=useState(false),[error,setError]=useState('');
 const url=window.location.origin+'/#profile='+encodeURIComponent(user.id);
 return <main className="r-page"><button className="r-link" onClick={onBack}>← Voltar ao perfil</button><header className="r-heading"><div><span className="r-eyebrow">CONEXÕES DA CENA CRIATIVA</span><h1>Seu perfil</h1><p>{user.name} · @{user.username.replace('@','')}</p></div></header><section className="r-card r-form"><label>Link do perfil<input readOnly value={url}/></label><p>Este endereço funciona neste ambiente local. O projeto ainda não está publicado na internet.</p><button className="r-button" onClick={async()=>{try{await navigator.clipboard.writeText(url);setCopied(true);}catch{setError('Selecione o endereço acima e copie manualmente.');}}}>{copied?'Link copiado':'Copiar link'}</button>{error&&<p role="alert">{error}</p>}</section></main>;
}