import { useState,useEffect } from 'react';
import { User,Screen } from '../App';
import { apiRequest } from '../services/api';
import { BottomNav } from './BottomNav';
export function Notifications({user,onNavigate}:{user:User;onNavigate:(s:Screen)=>void}){
 const [items,setItems]=useState<any[]>([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const load=()=>apiRequest('/notifications').then(setItems).catch(e=>setError(e.message)).finally(()=>setLoading(false));
 useEffect(()=>{load();},[user.id]);
 return <main className="r-page"><header className="r-heading"><div><span className="r-eyebrow">ACONTECEU NA SUA REDE</span><h1>Notificações</h1></div><button className="r-button secondary" onClick={async()=>{try{await apiRequest('/notifications/read','PUT');await load();}catch(e){setError((e as Error).message);}}}>Marcar como lidas</button></header>{error&&<p role="alert" className="r-alert">{error}</p>}{loading?<p>Carregando…</p>:!items.length?<div className="r-empty"><h2>Tudo em dia.</h2><p>Novos interesses e respostas de colaboração aparecerão aqui.</p></div>:items.map(n=><article className="r-card" key={n.id} style={{marginBottom:12,opacity:n.read ? .7 : 1}}><span className="r-eyebrow">{n.category} · {new Date(n.created_at).toLocaleString('pt-BR')}</span><p>{n.text}</p><button className="r-link" onClick={()=>onNavigate(n.category === 'Mensagens' ? 'messages' : 'colab')}>Abrir ↗</button></article>)}<BottomNav currentScreen="notifications" onNavigate={onNavigate}/></main>;
}
