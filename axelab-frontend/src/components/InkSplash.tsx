interface InkSplashProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  color: 'blue' | 'yellow' | 'pink';
}

export function InkSplash({ position, color }: InkSplashProps) {
  const colorMap = {
    blue: '#171717',
    yellow: '#B8F23D',
    pink: '#E9553F'
  };

  const positionClasses = {
    'top-left': '-top-8 -left-8',
    'top-right': '-top-8 -right-8',
    'bottom-left': '-bottom-8 -left-8',
    'bottom-right': '-bottom-8 -right-8'
  };

  return (
    <div className={`absolute ${positionClasses[position]} w-32 h-32 pointer-events-none overflow-hidden opacity-50`}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Splash principal */}
        <ellipse
          cx="50"
          cy="50"
          rx="35"
          ry="40"
          fill={colorMap[color]}
          opacity="0.6"
          style={{
            filter: 'blur(10px)'
          }}
        />
        {/* Gotas menores */}
        <circle
          cx="30"
          cy="60"
          r="12"
          fill={colorMap[color]}
          opacity="0.5"
          style={{
            filter: 'blur(5px)'
          }}
        />
        <circle
          cx="70"
          cy="35"
          r="15"
          fill={colorMap[color]}
          opacity="0.45"
          style={{
            filter: 'blur(7px)'
          }}
        />
        <circle
          cx="55"
          cy="75"
          r="8"
          fill={colorMap[color]}
          opacity="0.55"
          style={{
            filter: 'blur(4px)'
          }}
        />
      </svg>
    </div>
  );
}