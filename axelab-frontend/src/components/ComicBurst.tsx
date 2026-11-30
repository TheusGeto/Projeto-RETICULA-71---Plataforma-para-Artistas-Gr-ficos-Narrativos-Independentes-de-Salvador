interface ComicBurstProps {
  className?: string;
  color?: string;
  size?: number;
}

export function ComicBurst({ className = '', color = '#B8F23D', size = 80 }: ComicBurstProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M50 0 L55 40 L95 35 L60 55 L85 85 L50 65 L15 85 L40 55 L5 35 L45 40 Z"
        fill={color}
        opacity="0.6"
      />
    </svg>
  );
}
