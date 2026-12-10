import { Link, useParams } from 'react-router-dom';

export default function JobDetail() {
  const { id } = useParams();
  return (
    <div>
      <Link to="/">← Back</Link>
      <h1>Job {id}</h1>
    </div>
  );
}