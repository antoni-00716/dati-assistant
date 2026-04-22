'use client';

interface SkeletonLoaderProps {
  lines?: number;
  height?: string;
}

export default function SkeletonLoader({ lines = 3, height = 'h-4' }: SkeletonLoaderProps) {
  const brailleChars = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

  return (
    <div className="space-y-3">
      <div className="flex gap-1 text-accent-blue/60 text-lg">
        {brailleChars.map((char, i) => (
          <span
            key={i}
            className="animate-pulse"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            {char}
          </span>
        ))}
      </div>
      <div className={`bg-white/5 rounded ${height} w-full animate-pulse`} />
      <div className={`bg-white/5 rounded ${height} w-4/5 animate-pulse`} />
      {lines > 2 && (
        <div className={`bg-white/5 rounded ${height} w-3/5 animate-pulse`} />
      )}
    </div>
  );
}
