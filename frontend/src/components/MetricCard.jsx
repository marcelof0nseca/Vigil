function MetricCard({ label, value, accent = 'blue', hint }) {
  return (
    <article className={`metric-card metric-${accent}`}>
      <p className="eyebrow">{label}</p>
      <strong>{value}</strong>
      <span>{hint}</span>
    </article>
  );
}

export default MetricCard;
