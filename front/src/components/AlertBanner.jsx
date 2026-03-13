export function AlertBanner({ alert }) {
  return (
    <article className={`alert-banner alert-${alert.severity || 'warning'}`}>
      <div>
        <strong>{alert.title}</strong>
        <p>{alert.description}</p>
      </div>
      <span className="alert-pill">{alert.severity || 'warning'}</span>
    </article>
  );
}
