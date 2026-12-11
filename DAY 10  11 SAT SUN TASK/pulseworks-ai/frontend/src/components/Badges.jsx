import { getInitials } from '../utils/formatters';

const STATUS_STYLES = {
  Pending: 'bg-slate-100 text-slate-700 border-slate-300',
  'In Progress': 'bg-[#EBF2FA] text-[#203E63] border-[#315B88]/30',
  Completed: 'bg-[#EAF7F1] text-[#27865F] border-[#27865F]/30',
};

const STATUS_DOTS = {
  Pending: 'bg-slate-500',
  'In Progress': 'bg-[#315B88]',
  Completed: 'bg-[#27865F]',
};

const PRIORITY_STYLES = {
  Low: 'bg-[#EAF7F1] text-[#27865F] border-[#27865F]/30',
  Medium: 'bg-[#FDF5E6] text-[#B98227] border-[#B98227]/30',
  High: 'bg-[#FCECEC] text-[#A83232] border-[#A83232]/30',
};

export function StatusBadge({ status }) {
  const classes = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  const dotClass = STATUS_DOTS[status] || STATUS_DOTS.Pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const classes = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${classes}`}
    >
      {priority}
    </span>
  );
}

export function RoleBadge({ role }) {
  const isAdmin = role === 'admin';
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
        isAdmin
          ? 'bg-[#203E63] text-white'
          : 'bg-slate-100 text-slate-700 border border-slate-200'
      }`}
    >
      {role}
    </span>
  );
}

export function UserAvatar({ user, size = 'md', showOnline = false, isOnline = false }) {
  const sizes = {
    sm: 'h-7 w-7 text-xs',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-base',
    xl: 'h-16 w-16 text-lg',
  };

  return (
    <div className="relative inline-flex shrink-0">
      <div
        className={`${sizes[size] || sizes.md} flex items-center justify-center rounded-full font-semibold text-white shadow-sm`}
        style={{ backgroundColor: user?.avatarColor || '#203E63' }}
        title={user?.name || 'User'}
      >
        {getInitials(user?.name || 'PW')}
      </div>
      {showOnline && (
        <span
          className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
            isOnline ? 'bg-[#27865F]' : 'bg-slate-400'
          }`}
        />
      )}
    </div>
  );
}
