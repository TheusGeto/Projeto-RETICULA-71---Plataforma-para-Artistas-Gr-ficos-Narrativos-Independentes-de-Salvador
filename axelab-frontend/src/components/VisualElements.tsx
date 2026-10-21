// Componente de Loader com Pincel
export function BrushLoader({ size = 40 }: { size?: number }) {
  return (
    <div className="flex items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 50 50"
          className="animate-spin"
          style={{ width: size, height: size }}
        >
          <path
            d="M25 5 L25 15 M25 35 L25 45 M5 25 L15 25 M35 25 L45 25"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M25 10 L30 20 L25 15 L20 20 Z"
            fill="#DB2777"
            className="animate-pulse"
          />
        </svg>
      </div>
    </div>
  );
}

// Balão de Quadrinho para Notificações
export function ComicBubble({ 
  message, 
  type = 'info',
  onClose 
}: { 
  message: string; 
  type?: 'info' | 'success' | 'error';
  onClose?: () => void;
}) {
  const colors = {
    info: 'bg-white border-[#1E3A8A]',
    success: 'bg-[#FBBF24]/10 border-[#FBBF24]',
    error: 'bg-[#DB2777]/10 border-[#DB2777]'
  };

  const textColors = {
    info: 'text-gray-800',
    success: 'text-[#1E3A8A]',
    error: 'text-[#DB2777]'
  };

  return (
    <div className={`relative ${colors[type]} border-2 rounded-2xl px-4 py-3 shadow-lg`}>
      <div className="absolute -bottom-3 left-8 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent" 
           style={{ borderTopColor: type === 'info' ? '#1E3A8A' : type === 'success' ? '#FBBF24' : '#DB2777' }} 
      />
      <p className={`text-sm ${textColors[type]}`}>{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className="absolute -top-2 -right-2 w-6 h-6 bg-gray-800 text-white rounded-full text-xs hover:bg-gray-900 transition-all"
        >
          ×
        </button>
      )}
    </div>
  );
}

// Onomatopeia para Erros
export function ErrorOnomatopoeia({ 
  text = 'PLIM!',
  visible 
}: { 
  text?: string;
  visible: boolean;
}) {
  if (!visible) return null;

  return (
    <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none">
      <div className="relative animate-bounce">
        <div className="text-6xl text-[#DB2777] opacity-90 transform rotate-12"
             style={{
               textShadow: '3px 3px 0px #FBBF24, -2px -2px 0px #1E3A8A',
               WebkitTextStroke: '2px white'
             }}>
          {text}
        </div>
      </div>
    </div>
  );
}

// Separador com Fitinha
export function FitinhaSeparator() {
  return (
    <div className="flex items-center justify-center my-6">
      <div className="h-px bg-gradient-to-r from-transparent via-[#FBBF24] to-transparent w-full max-w-xs" />
      <div className="px-3 text-2xl">🎀</div>
      <div className="h-px bg-gradient-to-r from-transparent via-[#FBBF24] to-transparent w-full max-w-xs" />
    </div>
  );
}

// Textura de papel nos fundos
export function PaperTexture({ opacity = 0.03 }: { opacity?: number }) {
  return (
    <div 
      className="absolute inset-0 pointer-events-none"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='${opacity}' /%3E%3C/svg%3E")`,
        opacity: opacity
      }}
    />
  );
}
