import { Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import JobDetail from './pages/JobDetail';
import NewJob from './pages/NewJob';

export default function App() {
  return (
    <>
      <header className="site-header">
        <div className="inner">
          <Link to="/" className="brand">CronWatch</Link>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/jobs/new" element={<NewJob />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
        </Routes>
      </main>
    </>
  );
}