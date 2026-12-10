import { request } from './client';

export const getJobs = () => request('/api/jobs');
export const getJob = (id) => request(`/api/jobs/${id}`);
export const createJob = (data) => request('/api/jobs', { method: 'POST', body: data });
export const updateJob = (id, data) => request(`/api/jobs/${id}`, { method: 'PUT', body: data });
export const deleteJob = (id) => request(`/api/jobs/${id}`, { method: 'DELETE' });
export const getJobPings = (id, limit = 50) => request(`/api/jobs/${id}/pings?limit=${limit}`);
export const getJobEvents = (id, limit = 50) => request(`/api/jobs/${id}/events?limit=${limit}`);
export const getStats = () => request('/api/stats');