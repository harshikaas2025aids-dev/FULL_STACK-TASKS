import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DEPARTMENTS, STUDENT_STATUSES } from '../services/studentService';

const INITIAL_FORM = {
  studentId: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  department: DEPARTMENTS[0],
  semester: 1,
  gpa: 3.0,
  status: 'Active',
};

const StudentFormModal = ({ isOpen, student, onClose, onSubmit }) => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (student) {
      setFormData({
        studentId: student.studentId || '',
        firstName: student.firstName || '',
        lastName: student.lastName || '',
        email: student.email || '',
        phone: student.phone || '',
        department: student.department || DEPARTMENTS[0],
        semester: student.semester ?? 1,
        gpa: student.gpa ?? 0,
        status: student.status || 'Active',
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setFormError('');
  }, [student, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'semester' || name === 'gpa' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      await onSubmit(formData);
      onClose();
    } catch (err) {
      setFormError(err.message || 'Could not save student record');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <h3 className="modal-title">{student ? 'Edit Student' : 'Add New Student'}</h3>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            {formError && (
              <div className="form-field full">
                <div className="alert alert-error">{formError}</div>
              </div>
            )}

            <div className="form-field">
              <label htmlFor="studentId">Student ID *</label>
              <input
                id="studentId"
                name="studentId"
                className="input"
                placeholder="STU-1001"
                value={formData.studentId}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="status">Status *</label>
              <select
                id="status"
                name="status"
                className="select"
                value={formData.status}
                onChange={handleChange}
              >
                {STUDENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="firstName">First Name *</label>
              <input
                id="firstName"
                name="firstName"
                className="input"
                placeholder="Aarav"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="lastName">Last Name *</label>
              <input
                id="lastName"
                name="lastName"
                className="input"
                placeholder="Sharma"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="email">Email *</label>
              <input
                id="email"
                name="email"
                type="email"
                className="input"
                placeholder="aarav.sharma@university.edu"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                name="phone"
                className="input"
                placeholder="+1 555-0142"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-field full">
              <label htmlFor="department">Department *</label>
              <select
                id="department"
                name="department"
                className="select"
                value={formData.department}
                onChange={handleChange}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="semester">Semester (1-8) *</label>
              <input
                id="semester"
                name="semester"
                type="number"
                min="1"
                max="8"
                className="input"
                value={formData.semester}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="gpa">GPA (0.0 - 4.0)</label>
              <input
                id="gpa"
                name="gpa"
                type="number"
                min="0"
                max="4"
                step="0.01"
                className="input"
                value={formData.gpa}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : student ? 'Save Changes' : 'Create Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentFormModal;
