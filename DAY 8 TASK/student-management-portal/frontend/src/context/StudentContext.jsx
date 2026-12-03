import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as studentService from '../services/studentService';

const StudentContext = createContext(null);

export const StudentProvider = ({ children }) => {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    averageGpa: 0,
    departments: [],
  });
  const [filters, setFilters] = useState({
    q: '',
    department: 'All',
    status: 'All',
  });
  const [health, setHealth] = useState({
    status: 'checking',
    database: 'unknown',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshHealth = useCallback(async () => {
    try {
      const result = await studentService.checkHealth();
      setHealth({
        status: result.status || 'ok',
        database: result.database || 'unknown',
      });
      return result;
    } catch {
      setHealth({ status: 'offline', database: 'disconnected' });
      return null;
    }
  }, []);

  const fetchStudents = useCallback(async (activeFilters = filters) => {
    setLoading(true);
    setError('');
    try {
      const [studentsRes, statsRes] = await Promise.all([
        studentService.getStudents({
          ...(activeFilters.q ? { q: activeFilters.q } : {}),
          ...(activeFilters.department !== 'All' ? { department: activeFilters.department } : {}),
          ...(activeFilters.status !== 'All' ? { status: activeFilters.status } : {}),
        }),
        studentService.getStudentStats(),
      ]);
      setStudents(studentsRes.data || []);
      setStats(
        statsRes.data || {
          totalStudents: 0,
          activeStudents: 0,
          averageGpa: 0,
          departments: [],
        }
      );
    } catch (err) {
      setError(err.message || 'Failed to load student records');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  useEffect(() => {
    fetchStudents(filters);
  }, [filters, fetchStudents]);

  const addStudent = async (payload) => {
    const res = await studentService.createStudent(payload);
    await fetchStudents(filters);
    return res.data;
  };

  const editStudent = async (id, payload) => {
    const res = await studentService.updateStudent(id, payload);
    await fetchStudents(filters);
    return res.data;
  };

  const removeStudent = async (id) => {
    await studentService.deleteStudent(id);
    await fetchStudents(filters);
  };

  const updateFilters = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const resetFilters = () => {
    setFilters({ q: '', department: 'All', status: 'All' });
  };

  return (
    <StudentContext.Provider
      value={{
        students,
        stats,
        filters,
        health,
        loading,
        error,
        setError,
        refreshHealth,
        fetchStudents,
        addStudent,
        editStudent,
        removeStudent,
        updateFilters,
        resetFilters,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
};

export const useStudents = () => {
  const ctx = useContext(StudentContext);
  if (!ctx) {
    throw new Error('useStudents must be used inside a StudentProvider');
  }
  return ctx;
};
