import logo from '../assets/reticula-logo.png';
import symbol from '../assets/reticula-symbol.png';
export function Brand({compact=false}:{compact?:boolean}) {
  return <img className={compact?'r-brand-symbol':'r-brand-logo'} src={compact?symbol:logo} alt="Retícula 71"/>;
}
export function PrintIcon({name,size=24}:{name:string;size?:number}) {
  const paths:Record<string,React.ReactNode>={
    home:<><path d="M3 16V7h18v10H8l-4 4v-5"/><path d="M6 12h3l2-4 3 8 2-4h3"/></>,
    projects:<><path d="M3 6h7l2 3h9v12H3z"/><path d="M7 13h10M7 17h6M6 3h8l3 3"/></>,
    colab:<><path d="M2 4h13v10H9l-4 4v-4H2zM18 8h4v12h-4l-3 3v-6"/><path d="M6 8h5M8.5 5.5v5"/></>,
    explore:<><circle cx="12" cy="12" r="8"/><path d="m15 7-2 6-6 3 3-6zM12 1v3M12 20v3M1 12h3M20 12h3"/></>,
    profile:<><circle cx="12" cy="8" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3M2 3V1h3M19 1h3v3"/></>,
    stories:<><path d="M12 5C8 2 4 3 2 4v16c4-2 7-1 10 1 3-2 6-3 10-1V4c-3-1-6-2-10 1v16M5 8h4M15 8h4M5 12h4M15 12h4"/></>,
    journey:<><path d="M4 20h5v-6h6V8h5M16 4h5v5"/><circle cx="4" cy="20" r="2"/></>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="miter" strokeLinecap="square" aria-hidden="true">{paths[name]||paths.projects}</svg>;
}
