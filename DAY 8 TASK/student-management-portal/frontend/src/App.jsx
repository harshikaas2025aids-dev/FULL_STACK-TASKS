import { useState } from 'react';
import ConfirmModal from './components/ConfirmModal';
import Layout from './components/Layout';
import StudentFormModal from './components/StudentFormModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StudentProvider, useStudents } from './context/StudentContext';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDetailPage from './pages/StudentDetailPage';
import StudentsPage from './pages/StudentsPage';

const PortalWorkspace = () => {
  const { error, setError, addStudent, editStudent, removeStudent } = useStudents();

  const [activePage, setActivePage] = useState('dashboard');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const openCreateModal = () => {
    setEditingStudent(null);
    setIsFormOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setIsFormOpen(true);
  };

  const handleSaveStudent = async (payload) => {
    if (editingStudent) {
      const updated = await editStudent(editingStudent._id, payload);
      if (selectedStudent && selectedStudent._id === updated._id) {
        setSelectedStudent(updated);
      }
    } else {
      await addStudent(payload);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingStudent) return;
    setDeleteLoading(true);
    try {
      await removeStudent(deletingStudent._id);
      if (selectedStudent && selectedStudent._id === deletingStudent._id) {
        setSelectedStudent(null);
        setActivePage('students');
      }
      setDeletingStudent(null);
    } catch (err) {
      setError(err.message || 'Failed to delete student');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleViewStudent = (student) => {
    setSelectedStudent(student);
    setActivePage('detail');
  };

  const pageMeta = {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Overview of student enrollments, GPA metrics, and departments',
    },
    students: {
      title: 'Student Directory',
      subtitle: 'Search, filter, create, edit, and manage student records',
    },
    detail: {
      title: 'Student Profile',
      subtitle: 'Detailed academic and contact information',
    },
  };

  const currentMeta = pageMeta[activePage] || pageMeta.dashboard;

  return (
    <Layout
      activePage={activePage === 'detail' ? 'students' : activePage}
      onNavigate={(page) => {
        setSelectedStudent(null);
        setActivePage(page);
      }}
      pageTitle={currentMeta.title}
      pageSubtitle={currentMeta.subtitle}
      onAddStudent={openCreateModal}
    >
      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary" onClick={() => setError('')}>
            Dismiss
          </button>
        </div>
      )}

      {activePage === 'dashboard' && (
        <DashboardPage
          onOpenStudents={() => setActivePage('students')}
          onViewStudent={handleViewStudent}
          onAddStudent={openCreateModal}
        />
      )}

      {activePage === 'students' && (
        <StudentsPage
          onViewStudent={handleViewStudent}
          onEditStudent={openEditModal}
          onDeleteStudent={setDeletingStudent}
          onAddStudent={openCreateModal}
        />
      )}

      {activePage === 'detail' && (
        <StudentDetailPage
          student={selectedStudent}
          onBack={() => {
            setSelectedStudent(null);
            setActivePage('students');
          }}
          onEdit={openEditModal}
          onDelete={setDeletingStudent}
        />
      )}

      <StudentFormModal
        isOpen={isFormOpen}
        student={editingStudent}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSaveStudent}
      />

      <ConfirmModal
        isOpen={Boolean(deletingStudent)}
        title="Delete Student"
        message={
          deletingStudent
            ? `Are you sure you want to delete ${deletingStudent.firstName} ${deletingStudent.lastName} (${deletingStudent.studentId})?`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingStudent(null)}
        loading={deleteLoading}
      />
    </Layout>
  );
};

const AppContent = () => {
  const { isAuthenticated, authLoading } = useAuth();
  const [authView, setAuthView] = useState('login');

  if (authLoading) {
    return (
      <div className="auth-shell">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <p className="muted-text" style={{ margin: 0 }}>
            Checking session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return authView === 'register' ? (
      <RegisterPage onSwitchToLogin={() => setAuthView('login')} />
    ) : (
      <LoginPage onSwitchToRegister={() => setAuthView('register')} />
    );
  }

  return (
    <StudentProvider>
      <PortalWorkspace />
    </StudentProvider>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
