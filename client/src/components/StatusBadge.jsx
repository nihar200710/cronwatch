const COLORS = {
  Healthy: { background: '#dcfce7', color: '#166534' },
  Late:    { background: '#fef9c3', color: '#854d0e' },
  Missed:  { background: '#fee2e2', color: '#991b1b' },
  Failed:  { background: '#fecaca', color: '#7f1d1d' },
  New:     { background: '#e0e7ff', color: '#3730a3' },
};

export default function StatusBadge({ status }) {
  const style = COLORS[status] || COLORS.New;
  return (
    <span
      style={{
        ...style,
        padding: '2px 10px',
        borderRadius: '999px',
        fontSize: '0.8rem',
        fontWeight: 600,
      }}
    >
      {status}
    </span>
  );
}