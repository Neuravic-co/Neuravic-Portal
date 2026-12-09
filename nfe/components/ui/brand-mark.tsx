/** The Neuravic mark: five pieces on a 256 grid. */
export const MARK_PIECES = [
  "128,0 64,64 128,128",
  "256,0 192,64 256,128",
  "128,128 192,128 192,192",
  "64,128 128,128 128,192 64,256 64,192 0,192",
  "256,128 192,192 256,256",
];

export function BrandMark({ size, className, style }: { size: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" aria-hidden="true" focusable="false" className={className} style={style}>
      {MARK_PIECES.map((points) => (
        <polygon key={points} points={points} />
      ))}
    </svg>
  );
}
