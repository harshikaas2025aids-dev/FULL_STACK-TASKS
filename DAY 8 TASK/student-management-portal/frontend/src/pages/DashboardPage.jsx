import { ArrowRight } from 'lucide-react';
import StatsCards from '../components/StatsCards';
import { useStudents } from '../context/StudentContext';

const DashboardPage = ({ onOpenStudents, onViewStudent, onAddStudent }) => {
  const { students, stats, health, loading } = useStudents();
  const recentStudents = students.slice(0, 5);
  const totalCount = stats.totalStudents || 1;

  return (
    <>
      {health.status === 'ok' && health.database !== 'connected' && (
        <div className="alert alert-warning">
          <span>
            Express API is running, but MongoDB is disconnected. Start MongoDB and verify{' '}
            <code>MONGO_URI</code> in <code>backend/.env</code> to enable student persistence.
          </span>
        </div>
      )}

      <StatsCards stats={stats} />

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Enrollments</h3>
            <button type="button" className="btn btn-secondary" onClick={onOpenStudents}>
              <span>View All</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="card-body">
            {loading ? (
              <p className="muted-text">Loading recent enrollments...</p>
            ) : recentStudents.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 12px' }}>
                <h3>No student records yet</h3>
                <p>Add your first student to populate the portal dashboard.</p>
                <button type="button" className="btn btn-primary" onClick={onAddStudent}>
                  Add Student
                </button>
              </div>
            ) : (
              <div className="dept-list">
                {recentStudents.map((student) => (
                  <div
                    key={student._id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                      paddingBottom: '10px',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    <div>
                      <button
                        type="button"
                        className="student-name-btn"
                        onClick={() => onViewStudent(student)}
                      >
                        {student.firstName} {student.lastName}
                      </button>
                      <div className="muted-text">
                        {student.studentId} · {student.department}
                      </div>
                    </div>
                    <span className="muted-text">GPA {Number(student.gpa ?? 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Department Breakdown</h3>
          </div>
          <div className="card-body">
            {stats.departments?.length ? (
              <div className="dept-list">
                {stats.departments.map((dept) => {
                  const pct = Math.round((dept.count / totalCount) * 100);
                  return (
                    <div key={dept.department} className="dept-row">
                      <div className="dept-row-head">
                        <span>{dept.department}</span>
                        <span>
                          {dept.count} ({pct}%)
                        </span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="muted-text">Department statistics will appear once students are added.</p>
            )}
          </div>
        </section>
      </div>
    </>
  );
};

export default DashboardPage;
