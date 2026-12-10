import { useEffect, useState } from 'react';

export default function App() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then(setHealth)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <h1>CronWatch</h1>
      {error && <p>Error: {error}</p>}
      <pre>{health ? JSON.stringify(health, null, 2) : 'Loading...'}</pre>
    </div>
  );
}