import { useState, useEffect, useCallback } from 'react';
import { applicationService } from '../services/applicationService';

export const useApplications = ({ candidateUid, employerUid, jobId } = {}) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      let data = [];
      if (jobId) {
        data = await applicationService.getJobApplications(jobId);
      } else if (employerUid) {
        data = await applicationService.getEmployerApplications(employerUid);
      } else if (candidateUid) {
        data = await applicationService.getCandidateApplications(candidateUid);
      }
      setApplications(data);
    } catch (err) {
      console.error('Error fetching applications:', err);
      setError(err.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, [candidateUid, employerUid, jobId]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const updateStatus = async (applicationId, newStatus) => {
    await applicationService.updateApplicationStatus(applicationId, newStatus);
    setApplications((prev) =>
      prev.map((app) => (app.applicationId === applicationId ? { ...app, status: newStatus } : app))
    );
  };

  const withdraw = async (applicationId) => {
    await applicationService.withdrawApplication(applicationId);
    setApplications((prev) =>
      prev.map((app) => (app.applicationId === applicationId ? { ...app, status: 'Withdrawn' } : app))
    );
  };

  const exportCsv = (title) => {
    applicationService.exportApplicationsToCsv(applications, title);
  };

  return {
    applications,
    loading,
    error,
    updateStatus,
    withdraw,
    exportCsv,
    refetch: fetchApplications
  };
};

export default useApplications;
