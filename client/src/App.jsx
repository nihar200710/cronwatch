import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import JobDetail from './pages/JobDetail';
import NewJob from './pages/NewJob';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/jobs/:id" element={<JobDetail />} />
      <Route path="/jobs/new" element={<NewJob />} />
      <Route path="/jobs/:id" element={<JobDetail />} />
    </Routes>
  );
}