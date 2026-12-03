import { useState } from 'react';
import { Eye, EyeOff, GraduationCap, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { USER_ROLES } from '../services/authService';

const RegisterPage = ({ onSwitchToLogin }) => {
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Staff',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        role: formData.role,
        password: formData.password,
      });
    } catch (err) {
      setError(err.message || 'Failed to register account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-header">
          <div className="brand-icon">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1 className="auth-title">EduPortal</h1>
            <p className="auth-subtitle">Create your portal account</p>
          </div>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication Mode">
          <button
            type="button"
            className="auth-tab"
            aria-selected="false"
            onClick={onSwitchToLogin}
          >
            Sign In
          </button>
          <button type="button" className="auth-tab active" aria-selected="true">
            Create Account
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-field">
            <label htmlFor="register-name">Full Name</label>
            <div className="input-wrap">
              <User size={16} className="input-icon" />
              <input
                id="register-name"
                name="name"
                type="text"
                className="input with-icon"
                placeholder="Dr. Ananya Rao"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="register-email">Email Address</label>
            <div className="input-wrap">
              <Mail size={16} className="input-icon" />
              <input
                id="register-email"
                name="email"
                type="email"
                className="input with-icon"
                placeholder="you@university.edu"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="register-role">Role</label>
            <select
              id="register-role"
              name="role"
              className="select"
              value={formData.role}
              onChange={handleChange}
            >
              {USER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="register-password">Password (min 6 characters)</label>
            <div className="input-wrap">
              <Lock size={16} className="input-icon" />
              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="input with-icon with-right-icon"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={6}
                required
              />
              <button
                type="button"
                className="input-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="register-confirm-password">Confirm Password</label>
            <div className="input-wrap">
              <Lock size={16} className="input-icon" />
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                className="input with-icon"
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer-text">
          Already have an account?{' '}
          <button type="button" className="text-link-btn" onClick={onSwitchToLogin}>
            Sign in here
          </button>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
