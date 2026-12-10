import { Link, useNavigate } from 'react-router-dom';
import JobForm from '../components/JobForm';
import { createJob } from '../api/jobs';

export default function NewJob() {
  const navigate = useNavigate();

  const handleCreate = async (data) => {
    const job = await createJob(data);
    navigate(`/jobs/${job._id}`); // go to the new job's page
  };

  return (
    <div>
      <Link to="/">← Back</Link>
      <h1>New job</h1>
      <JobForm onSubmit={handleCreate} submitLabel="Create job" />
    </div>
  );
}