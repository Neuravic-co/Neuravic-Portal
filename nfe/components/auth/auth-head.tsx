/** The title and the line under it at the top of every account page. */
export function AuthHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="auth-head">
      <h1>{title}</h1>
      {sub ? <p className="muted">{sub}</p> : null}
    </div>
  );
}
