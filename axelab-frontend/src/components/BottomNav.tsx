import { PrintIcon } from './Brand';
import { Home, Compass, FolderOpen, Users, UserRound } from 'lucide-react';
import { Screen } from '../App';
export function BottomNav({currentScreen,onNavigate}:{currentScreen:Screen;onNavigate:(s:Screen)=>void}) {
 return <nav className="r-bottom" aria-label="Navegação principal">{([['home','Pulso',Home],['projects','Projetos',FolderOpen],['colab','Colab',Users],['explore','Radar',Compass],['profile','Perfil',UserRound]] as const).map(([s,label,Icon])=><button key={s} aria-current={currentScreen===s?'page':undefined} onClick={()=>onNavigate(s)}><span className="r-nav-icon"><PrintIcon name={s} size={25}/></span><span>{label}</span></button>)}</nav>;
}
