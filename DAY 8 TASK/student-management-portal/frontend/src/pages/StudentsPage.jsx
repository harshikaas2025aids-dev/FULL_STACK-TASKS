import StudentTable from '../components/StudentTable';
import { useStudents } from '../context/StudentContext';

const StudentsPage = ({ onViewStudent, onEditStudent, onDeleteStudent, onAddStudent }) => {
  const { students, loading, filters, updateFilters, resetFilters } = useStudents();

  return (
    <StudentTable
      students={students}
      loading={loading}
      filters={filters}
      onFilterChange={updateFilters}
      onResetFilters={resetFilters}
      onView={onViewStudent}
      onEdit={onEditStudent}
      onDelete={onDeleteStudent}
      onAddStudent={onAddStudent}
    />
  );
};

export default StudentsPage;
