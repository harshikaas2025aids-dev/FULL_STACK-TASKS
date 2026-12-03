import { Eye, Pencil, Search, Trash2, Users } from 'lucide-react';
import { DEPARTMENTS, STUDENT_STATUSES } from '../services/studentService';

const STATUS_CLASS = {
  Active: 'active',
  Inactive: 'inactive',
  Graduated: 'graduated',
  'On Leave': 'on-leave',
};

const StudentTable = ({
  students,
  loading,
  filters,
  onFilterChange,
  onResetFilters,
  onView,
  onEdit,
  onDelete,
  onAddStudent,
}) => {
  return (
    <div className="card">
      <div className="filters-bar">
        <div className="input-wrap">
          <Search size={16} className="input-icon" />
          <input
            type="text"
            className="input with-icon"
            placeholder="Search by ID, name, email, or department..."
            value={filters.q}
            onChange={(e) => onFilterChange({ q: e.target.value })}
          />
        </div>

        <select
          className="select"
          value={filters.department}
          onChange={(e) => onFilterChange({ department: e.target.value })}
          aria-label="Filter by department"
        >
          <option value="All">All Departments</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={filters.status}
          onChange={(e) => onFilterChange({ status: e.target.value })}
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          {STUDENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
          Reset
        </button>
      </div>

      {loading ? (
        <div className="empty-state">
          <p>Loading student records...</p>
        </div>
      ) : students.length === 0 ? (
        <div className="empty-state">
          <Users size={34} />
          <h3>No students found</h3>
          <p>Try adjusting your search filters or add a new student record.</p>
          <button type="button" className="btn btn-primary" onClick={onAddStudent}>
            Add First Student
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Semester</th>
                <th>GPA</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student._id}>
                  <td>
                    <strong>{student.studentId}</strong>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="student-name-btn"
                      onClick={() => onView(student)}
                    >
                      {student.firstName} {student.lastName}
                    </button>
                    <div className="muted-text">{student.email}</div>
                  </td>
                  <td>{student.department}</td>
                  <td>Sem {student.semester}</td>
                  <td>{Number(student.gpa ?? 0).toFixed(2)}</td>
                  <td>
                    <span className={`badge ${STATUS_CLASS[student.status] || 'inactive'}`}>
                      {student.status}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        title="View Details"
                        onClick={() => onView(student)}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        title="Edit Student"
                        onClick={() => onEdit(student)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon danger"
                        title="Delete Student"
                        onClick={() => onDelete(student)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StudentTable;
