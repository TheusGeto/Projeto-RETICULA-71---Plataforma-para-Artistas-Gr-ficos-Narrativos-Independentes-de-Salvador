interface IconProps {
  size?: number;
  filled?: boolean;
  className?: string;
}

// Ícone de Curtida: Fitinha do Bonfim em formato de coração
export function LikeIcon({ size = 24, filled = false, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Coração feito de fitinha trançada */}
      <path
        d="M12 21C12 21 3.5 14 3.5 8.5C3.5 6 5 4.5 7 4.5C9 4.5 10.5 5.5 12 7.5C13.5 5.5 15 4.5 17 4.5C19 4.5 20.5 6 20.5 8.5C20.5 14 12 21 12 21Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Linhas da fitinha trançada */}
      <path
        d="M8 9L10 11M10 7L12 9M14 7L16 9"
        stroke={filled ? 'white' : 'currentColor'}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity={filled ? "0.6" : "0.3"}
      />
      {/* Padrão de tecido */}
      {!filled && (
        <>
          <line x1="6" y1="11" x2="8" y2="13" stroke="currentColor" strokeWidth="1" opacity="0.3" />
          <line x1="16" y1="11" x2="14" y2="13" stroke="currentColor" strokeWidth="1" opacity="0.3" />
        </>
      )}
      {/* Nós nas pontas (típico da fitinha) */}
      {filled && (
        <>
          <circle cx="6" cy="7" r="1.5" fill="white" opacity="0.8" />
          <circle cx="18" cy="7" r="1.5" fill="white" opacity="0.8" />
        </>
      )}
    </svg>
  );
}

// Ícone de Comentário: Balão de fala estilo mangá com linhas de ação
export function CommentIcon({ size = 24, filled = false, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Balão de fala angular estilo mangá */}
      <path
        d="M20 3H4C3.448 3 3 3.448 3 4V15C3 15.552 3.448 16 4 16H7L10 20L13 16H20C20.552 16 21 15.552 21 15V4C21 3.448 20.552 3 20 3Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Linhas de ação estilo mangá */}
      <path
        d="M7 7L17 7M7 10L15 10"
        stroke={filled ? 'white' : 'currentColor'}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity={filled ? "0.7" : "0.5"}
      />
      {/* Efeito de impacto/destaque */}
      {!filled && (
        <>
          <path d="M2 6L3 7M22 6L21 7M2 12L3 11M22 12L21 11" stroke="currentColor" strokeWidth="1" opacity="0.3" />
        </>
      )}
    </svg>
  );
}

// Ícone de Compartilhar: Setas circulares com linhas de velocidade (mangá)
export function ShareIcon({ size = 24, filled = false, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Estrela/raios expandindo (estilo mangá de energia) */}
      <circle
        cx="12"
        cy="12"
        r="3"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
      />
      {/* Raios de energia expandindo */}
      <path
        d="M12 3L12 7M12 17L12 21M3 12L7 12M17 12L21 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M5.5 5.5L8 8M16 16L18.5 18.5M5.5 18.5L8 16M16 8L18.5 5.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Linhas de velocidade/movimento */}
      {filled && (
        <>
          <path d="M4 10L6 10M4 14L6 14M18 10L20 10M18 14L20 14" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        </>
      )}
    </svg>
  );
}

// Ícone de Salvar: Tubo de ensaio com líquido colorido + elementos de mangá
export function SaveIcon({ size = 24, filled = false, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Tubo de ensaio estilizado */}
      <path
        d="M9 3H15V5H16C16.552 5 17 5.448 17 6V20C17 20.552 16.552 21 16 21H8C7.448 21 7 20.552 7 20V6C7 5.448 7.448 5 8 5H9V3Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Tampa do tubo */}
      <rect
        x="9"
        y="3"
        width="6"
        height="2"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
      />
      {/* Líquido dentro (nível) */}
      {filled && (
        <rect x="9" y="12" width="6" height="7" fill="white" opacity="0.4" rx="1" />
      )}
      {/* Bolhas de líquido estilo mangá */}
      <circle cx="10.5" cy="15" r="0.8" fill={filled ? 'white' : 'currentColor'} opacity={filled ? "0.7" : "0.4"} />
      <circle cx="13.5" cy="13" r="0.8" fill={filled ? 'white' : 'currentColor'} opacity={filled ? "0.7" : "0.4"} />
      <circle cx="11.5" cy="17" r="0.8" fill={filled ? 'white' : 'currentColor'} opacity={filled ? "0.7" : "0.4"} />
      {/* Linhas de medição */}
      <path
        d="M8.5 8H9.5M8.5 11H9.5M8.5 14H9.5M8.5 17H9.5"
        stroke={filled ? 'white' : 'currentColor'}
        strokeWidth="1"
        opacity="0.5"
      />
    </svg>
  );
}