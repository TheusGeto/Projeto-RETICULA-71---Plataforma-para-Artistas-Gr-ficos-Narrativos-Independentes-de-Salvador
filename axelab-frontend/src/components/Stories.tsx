import { useState, useEffect } from 'react';
import { User, Screen, Work } from '../App';
import { BottomNav } from './BottomNav';
import { SectionHeading } from './SectionHeading';
import { LikeIcon } from './CustomIcons';
import { fetchWorks, getFollowing } from '../services/api';
export function Stories({user,onNavigate,onViewWork}:{user:User;onNavigate:(s:Screen)=>void;onViewWork:(w:Work)=>void}) {
 const [stories,setStories]=useState<Work[]>([]),[following,setFollowing]=useState<Set<string>>(new Set()),[filter,setFilter]=useState('all'),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const load=async()=>{setLoading(true);try{const [works,follows]=await Promise.all([fetchWorks(),getFollowing(user.id)]);setStories(works.filter((w:Work)=>!w.isDraft).sort((a:Work,b:Work)=>(b.updatedAt||b.createdAt||'').localeCompare(a.updatedAt||a.createdAt||'')));setFollowing(new Set(follows.map((f:any)=>f.id)));setError('');}catch(e){setError((e as Error).message);}finally{setLoading(false);}};
 useEffect(()=>{load();},[user.id]);
 const filtered=stories.filter(s=>filter==='all'||(filter==='following'?following.has(s.artist.id):s.artist.location?.toLowerCase().includes('salvador')));
 return <main className="r-content-page r-stories"><SectionHeading title="Histórias recentes" eyebrow="LEITURAS / NARRATIVAS INDEPENDENTES" subtitle="Outros traços, novos universos. Encontre sua próxima leitura."/>
 <div className="r-library-bar"><span className="r-eyebrow">A ESTANTE DA COMUNIDADE</span><div className="r-actions">{[['all','Todas'],['following','Seguindo'],['salvador','Salvador']].map(([value,label])=><button key={value} className={'r-button '+(filter===value?'':'secondary')} aria-pressed={filter===value} onClick={()=>setFilter(value)}>{label}</button>)}</div></div>
 {error?<div className="r-alert" role="alert">{error} <button onClick={load}>Tentar novamente</button></div>:loading?<p role="status">Abrindo a estante…</p>:!filtered.length?<div className="r-empty"><h2>A próxima história está por vir.</h2><p>Nenhuma obra disponível neste filtro.</p></div>:<div className="r-library-grid">{filtered.map((story,index)=><button key={story.id} className="r-library-book" onClick={()=>onViewWork(story)}><div className="r-library-cover"><img src={story.cover} alt={'Capa de '+story.title} loading="lazy"/><span>{story.category}</span></div><div className="r-library-copy"><small>LEITURA / {String(index+1).padStart(2,'0')}</small><h2>{story.title} <span>↗</span></h2><p>{story.artist.name}</p><div><span>{story.chapters?.length||0} capítulos</span><span><LikeIcon size={16}/>{story.likes||0}</span></div></div></button>)}</div>}
 <BottomNav currentScreen="stories" onNavigate={onNavigate}/></main>;
}
