/** A grey tile with a small label over a value, used for profile details. */
export function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="fact">
      <div className="muted fs-12">{label}</div>
      <strong className="ellipsis fs-14">{value || "—"}</strong>
    </div>
  );
}

/** A label on the left and its value on the right, with a hairline under it. */
export function Row({ label, value, roomy = false }: { label: string; value: React.ReactNode; roomy?: boolean }) {
  return (
    <div className={`kv${roomy ? " kv--roomy" : ""}`}>
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  );
}

/** The small grey uppercase title at the top of a card. */
export function CardTitle({ children }: { children: React.ReactNode }) {
  return <span className="eyebrow">{children}</span>;
}
