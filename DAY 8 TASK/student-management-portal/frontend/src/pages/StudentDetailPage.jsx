import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';

const StudentDetailPage = ({ student, onBack, onEdit, onDelete }) => {
  if (!student) return null;

  const formattedDate = student.enrollmentDate
    ? new Date(student.enrollmentDate).toLocaleDateString()
    : 'N/A';

  return (
    <section className="card">
      <div className="card-header">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back to Students</span>
        </button>

        <div className="row-actions">
          <button type="button" className="btn btn-secondary" onClick={() => onEdit(student)}>
            <Pencil size={15} />
            <span>Edit</span>
          </button>
          <button type="button" className="btn btn-danger" onClick={() => onDelete(student)}>
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <div className="card-body">
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ margin: '0 0 4px', fontSize: '1.35rem' }}>
            {student.firstName} {student.lastName}
          </h3>
          <p className="muted-text" style={{ margin: 0 }}>
            {student.studentId} · {student.department}
          </p>
        </div>

        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label">Email Address</div>
            <div className="detail-value">{student.email}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Phone Number</div>
            <div className="detail-value">{student.phone || 'Not provided'}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Semester</div>
            <div className="detail-value">Semester {student.semester}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">GPA</div>
            <div className="detail-value">{Number(student.gpa ?? 0).toFixed(2)} / 4.00</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Enrollment Status</div>
            <div className="detail-value">{student.status}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Enrollment Date</div>
            <div className="detail-value">{formattedDate}</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StudentDetailPage;
