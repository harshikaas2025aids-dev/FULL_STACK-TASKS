import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Search, ShieldCheck, UserCheck, UserX, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { getErrorMessage, userApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PriorityBadge, RoleBadge, StatusBadge, UserAvatar } from '../components/Badges';
import { formatDate } from '../utils/formatters';

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedUserDetail, setSelectedUserDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userApi.getAll({
        search: search.trim() || undefined,
        role: roleFilter || undefined,
      });
      setUsers(res.users || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load users'));
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (targetUser, newRole) => {
    try {
      await userApi.update(targetUser._id, { role: newRole });
      toast.success(`${targetUser.name} is now ${newRole.toUpperCase()}`);
      loadUsers();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update role'));
    }
  };

  const handleToggleStatus = async (targetUser) => {
    const nextStatus = !targetUser.isActive;
    try {
      await userApi.updateStatus(targetUser._id, nextStatus);
      toast.success(
        `${targetUser.name} has been ${nextStatus ? 'activated' : 'deactivated'}`
      );
      loadUsers();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update status'));
    }
  };

  const openUserDetails = async (userId) => {
    setDetailLoading(true);
    try {
      const res = await userApi.getById(userId);
      setSelectedUserDetail(res);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load user details'));
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#203E63]">User Management</h1>
        <p className="text-sm text-slate-500">
          Manage workspace members, assign Admin or Member roles, and activate or deactivate accounts.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="pw-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name, email, or title..."
            className="pw-input pl-9"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="pw-input"
          aria-label="Filter by role"
        >
          <option value="">All Roles</option>
          <option value="admin">Admins</option>
          <option value="member">Members</option>
        </select>
      </div>

      {/* Table */}
      <div className="pw-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Assigned Tasks</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                    Loading workspace users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((member) => {
                  const isSelf = member._id === currentUser?._id;
                  return (
                    <tr key={member._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <UserAvatar user={member} size="md" showOnline isOnline={member.isOnline} />
                          <div>
                            <p className="font-semibold text-[#243447]">
                              {member.name} {isSelf && <span className="text-xs text-slate-400">(You)</span>}
                            </p>
                            <p className="text-xs text-slate-500">{member.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <RoleBadge role={member.role} />
                          <select
                            value={member.role}
                            onChange={(e) => handleRoleChange(member, e.target.value)}
                            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
                            aria-label={`Change role for ${member.name}`}
                          >
                            <option value="member">member</option>
                            <option value="admin">admin</option>
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            member.isActive
                              ? 'bg-[#EAF7F1] text-[#27865F]'
                              : 'bg-[#FCECEC] text-[#A83232]'
                          }`}
                        >
                          {member.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {member.taskStats?.assigned || 0} assigned ({member.taskStats?.completed || 0}{' '}
                        done)
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openUserDetails(member._id)}
                            className="pw-btn-secondary px-2.5 py-1.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </button>

                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(member)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                                member.isActive
                                  ? 'border border-[#A83232]/30 bg-[#FCECEC] text-[#A83232] hover:bg-red-100'
                                  : 'border border-[#27865F]/30 bg-[#EAF7F1] text-[#27865F] hover:bg-emerald-100'
                              }`}
                            >
                              {member.isActive ? (
                                <>
                                  <UserX className="h-3.5 w-3.5" />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <UserCheck className="h-3.5 w-3.5" />
                                  Activate
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Details Modal */}
      {(selectedUserDetail || detailLoading) && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="pw-card max-h-[85vh] w-full max-w-xl overflow-y-auto p-6">
            {detailLoading ? (
              <p className="py-8 text-center text-sm text-slate-500">Loading user details...</p>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <UserAvatar user={selectedUserDetail.user} size="lg" />
                    <div>
                      <h2 className="text-lg font-bold text-[#203E63]">
                        {selectedUserDetail.user.name}
                      </h2>
                      <p className="text-xs text-slate-500">{selectedUserDetail.user.email}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <RoleBadge role={selectedUserDetail.user.role} />
                        <span className="text-xs text-slate-500">
                          {selectedUserDetail.user.jobTitle}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedUserDetail(null)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#203E63]">
                    <ShieldCheck className="h-4 w-4" />
                    Assigned Tasks ({selectedUserDetail.assignedTasks?.length || 0})
                  </h3>

                  {!selectedUserDetail.assignedTasks ||
                  selectedUserDetail.assignedTasks.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-500">No tasks assigned to this member.</p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {selectedUserDetail.assignedTasks.map((t) => (
                        <li
                          key={t._id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2"
                        >
                          <div>
                            <Link
                              to={`/tasks/${t._id}`}
                              className="text-sm font-medium text-[#203E63] hover:underline"
                            >
                              {t.title}
                            </Link>
                            <p className="text-[11px] text-slate-400">
                              Due {formatDate(t.dueDate)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <PriorityBadge priority={t.priority} />
                            <StatusBadge status={t.status} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
