import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import { getJobs, getStats } from '../api/jobs';
import StatusBadge from '../components/StatusBadge';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import { timeAgo } from '../utils/time';

const STATUS_ORDER = ['Healthy', 'Late', 'Missed', 'Failed', 'New'];
const REFRESH_MS = 30 * 1000;

export default function Dashboard() {
  const jobs = useFetch(getJobs);
  const stats = useFetch(getStats);

  useEffect(() => {
    document.title = 'Dashboard | CronWatch';
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      jobs.refresh();
      stats.refresh();
    }, REFRESH_MS);
    return () => clearInterval(id);
  }, [jobs.refresh, stats.refresh]);

  if (jobs.loading || stats.loading) return <Loading />;
  if (jobs.error || stats.error) {
    return (
      <ErrorMessage
        message={jobs.error || stats.error}
        onRetry={() => {
          jobs.refresh();
          stats.refresh();
        }}
      />
    );
  }

  return (
    <div>
      <div className="page-head">
        <h1>Dashboard</h1>
        <Link to="/jobs/new" className="btn btn-primary">+ New job</Link>
      </div>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        {STATUS_ORDER.map((s) => (
          <div key={s} style={{ border: '1px solid #ddd', padding: '1rem', minWidth: 100 }}>
            <StatusBadge status={s} />
            <div style={{ fontSize: '1.8rem' }}>{stats.data.counts[s]}</div>
          </div>
        ))}
      </div>

      <h2>Jobs ({stats.data.total})</h2>
      {jobs.data.length === 0 ? (
        <p>No jobs yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Status</th>
              <th>Last seen</th>
              <th>Expected every</th>
            </tr>
          </thead>
          <tbody>
            {jobs.data.map((job) => (
              <tr key={job._id}>
                <td><Link to={`/jobs/${job._id}`}>{job.name}</Link></td>
                <td><StatusBadge status={job.status} /></td>
                <td>{timeAgo(job.lastPingAt)}</td>
                <td>{job.intervalMinutes} min</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}