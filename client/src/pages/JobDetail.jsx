import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import { getJob, getJobPings, getJobEvents, updateJob, deleteJob } from '../api/jobs';
import StatusBadge from '../components/StatusBadge';
import CopyButton from '../components/CopyButton';
import Timeline from '../components/Timeline';
import JobForm from '../components/JobForm';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import { timeAgo } from '../utils/time';

const REFRESH_MS = 30 * 1000;
const PING_BASE = import.meta.env.VITE_API_URL || window.location.origin;

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const job = useFetch(() => getJob(id), [id]);
  const pings = useFetch(() => getJobPings(id), [id]);
  const events = useFetch(() => getJobEvents(id), [id]);

  const [editing, setEditing] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    document.title = job.data ? `${job.data.name} | CronWatch` : 'CronWatch';
  }, [job.data]);

  useEffect(() => {
    const timer = setInterval(() => {
      job.refresh();
      pings.refresh();
      events.refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [job.refresh, pings.refresh, events.refresh]);

  const handleUpdate = async (data) => {
    await updateJob(id, data);
    await job.refresh();
    setEditing(false);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this job and all its history?')) return;
    try {
      await deleteJob(id);
      navigate('/');
    } catch (err) {
      setActionError(err.message);
    }
  };

  if (job.loading) return <Loading />;
  if (job.error) {
    return (
      <div>
        <Link to="/">← Back</Link>
        <ErrorMessage message={job.error} onRetry={job.refresh} />
      </div>
    );
  }

  const j = job.data;
  const successUrl = `${PING_BASE}/api/ping/${j.token}`;
  const failUrl = `${successUrl}/fail`;

  return (
    <div>
      <Link to="/">← Back</Link>
      <h1>{j.name} <StatusBadge status={j.status} /></h1>
      <p>
        Last seen: {timeAgo(j.lastPingAt)} · Expected every {j.intervalMinutes} min ·
        Grace {j.graceMinutes} min
      </p>

      {actionError && <p className="error" role="alert">{actionError}</p>}

      <div>
        <button type="button" className="btn" onClick={() => setEditing((v) => !v)}>
          {editing ? 'Cancel edit' : 'Edit'}
        </button>{' '}
        <button type="button" className="btn btn-danger" onClick={handleDelete}>
          Delete
        </button>
      </div>

      {editing && <JobForm initial={j} onSubmit={handleUpdate} submitLabel="Save changes" />}

      <h2>Ping URLs</h2>
      <p>Success: <code>{successUrl}</code> <CopyButton text={successUrl} /></p>
      <p>Failure: <code>{failUrl}</code> <CopyButton text={failUrl} label="Copy fail URL" /></p>
      <p>Add this to the end of your cron command:</p>
      <pre>{`&& curl -fsS --retry 3 ${successUrl}`}</pre>
      <CopyButton text={`&& curl -fsS --retry 3 ${successUrl}`} label="Copy curl snippet" />

      <h2>Status timeline</h2>
      {events.error ? (
        <ErrorMessage message={events.error} onRetry={events.refresh} />
      ) : (
        <Timeline events={events.data || []} />
      )}

      <h2>Ping history</h2>
      {pings.error && <ErrorMessage message={pings.error} onRetry={pings.refresh} />}
      {pings.data && pings.data.length === 0 && <p>No pings yet.</p>}
      {pings.data && pings.data.length > 0 && (
        <table>
          <thead>
            <tr><th>Received</th><th>Type</th><th>IP</th></tr>
          </thead>
          <tbody>
            {pings.data.map((p) => (
              <tr key={p._id}>
                <td>{new Date(p.receivedAt).toLocaleString()}</td>
                <td>{p.type}</td>
                <td>{p.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}