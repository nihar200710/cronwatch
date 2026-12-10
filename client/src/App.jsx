import useFetch from './hooks/useFetch';
import { getJobs, getStats } from './api/jobs';

export default function App() {
  const jobs = useFetch(getJobs);
  const stats = useFetch(getStats);

  if (jobs.loading || stats.loading) return <p>Loading...</p>;
  if (jobs.error || stats.error) return <p>Error: {jobs.error || stats.error}</p>;

  return (
    <div>
      <h1>CronWatch</h1>
      <pre>{JSON.stringify(stats.data, null, 2)}</pre>
      <ul>
        {jobs.data.map((j) => (
          <li key={j._id}>
            {j.name}: {j.status}
          </li>
        ))}
      </ul>
    </div>
  );
}