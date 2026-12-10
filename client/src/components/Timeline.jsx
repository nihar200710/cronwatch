import StatusBadge from './StatusBadge';

export default function Timeline({ events }) {
  if (events.length === 0) return <p>No status changes yet.</p>;

  return (
    <ul>
      {events.map((e) => (
        <li key={e._id}>
          <StatusBadge status={e.from} /> → <StatusBadge status={e.to} />{' '}
          <small>{new Date(e.at).toLocaleString()}</small>
        </li>
      ))}
    </ul>
  );
}