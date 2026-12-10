export default function StatusBadge({ status }) {
  const key = (status || 'New').toLowerCase();
  return <span className={`badge badge-${key}`}>{status}</span>;
}