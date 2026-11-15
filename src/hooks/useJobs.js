import { useState, useEffect, useMemo } from 'react';
import { jobService } from '../services/jobService';
import { JOB_STATUS } from '../utils/constants';

export const useJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'deadline' | 'openings'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const loadJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await jobService.getActiveJobs();
      setJobs(data);
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setError(err.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  // Extract all unique skills across active jobs
  const allSkills = useMemo(() => {
    const skillSet = new Set();
    jobs.forEach((j) => {
      if (Array.isArray(j.skills)) {
        j.skills.forEach((s) => skillSet.add(s));
      }
    });
    return Array.from(skillSet).sort();
  }, [jobs]);

  // Filtered & Sorted Jobs
  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    // Search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (j) =>
          j.jobProfile?.toLowerCase().includes(term) ||
          j.firmName?.toLowerCase().includes(term) ||
          j.jobDescription?.toLowerCase().includes(term) ||
          (Array.isArray(j.skills) && j.skills.some((s) => s.toLowerCase().includes(term)))
      );
    }

    // Skill filter
    if (selectedSkill !== 'ALL') {
      result = result.filter(
        (j) => Array.isArray(j.skills) && j.skills.includes(selectedSkill)
      );
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      result = result.filter((j) => j.status === statusFilter);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'deadline') {
        return new Date(a.deadline || 0) - new Date(b.deadline || 0);
      }
      if (sortBy === 'openings') {
        return (b.openings || 0) - (a.openings || 0);
      }
      // default: newest
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    return result;
  }, [jobs, searchTerm, selectedSkill, statusFilter, sortBy]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredJobs.length / itemsPerPage) || 1;
  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredJobs.slice(start, start + itemsPerPage);
  }, [filteredJobs, currentPage]);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return {
    jobs,
    loading,
    error,
    filteredJobs,
    paginatedJobs,
    allSkills,
    searchTerm,
    setSearchTerm,
    selectedSkill,
    setSelectedSkill,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
    currentPage,
    totalPages,
    goToPage,
    refetch: loadJobs
  };
};

export default useJobs;
