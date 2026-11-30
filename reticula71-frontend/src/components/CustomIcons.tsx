import { ReactNode } from 'react';
interface IconProps { size?: number; filled?: boolean; className?: string }
function IconFrame({ size = 24, className = '', children }: IconProps & { children: ReactNode }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{children}</svg>;
}
export function LikeIcon({ filled, ...props }: IconProps) {
  return <IconFrame {...props}><path d="M20.5 5.7c-2-2.4-5.5-2.1-8.5 1-3-3.1-6.5-3.4-8.5-1C.2 9.7 5.2 15.3 12 21c6.8-5.7 11.8-11.3 8.5-15.3Z" fill={filled ? 'currentColor' : 'none'}/>{filled && <path d="m6.3 8.2 1-1" stroke="#fff" strokeWidth="1.6"/>}</IconFrame>;
}
export function CommentIcon({ filled, ...props }: IconProps) {
  return <IconFrame {...props}><path d="M3 3h18v14H10l-5 4v-4H3Z" fill={filled ? 'currentColor' : 'none'}/><path d="M7 8h10M7 12h6" stroke={filled ? '#fff' : 'currentColor'}/></IconFrame>;
}
export function SaveIcon({ filled, ...props }: IconProps) {
  return <IconFrame {...props}><path d="M5 3h14v18l-7-4-7 4Z" fill={filled ? 'currentColor' : 'none'}/><path d="M9 7h6" stroke={filled ? '#fff' : 'currentColor'}/></IconFrame>;
}
export function ShareIcon(props: IconProps) {
  return <IconFrame {...props}><path d="M13 3h8v8M21 3 10 14M9 5H3v16h16v-6"/></IconFrame>;
}
