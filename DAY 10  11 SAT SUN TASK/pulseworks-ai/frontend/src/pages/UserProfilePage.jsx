import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, userApi } from '../services/api';
import { PriorityBadge, RoleBadge, StatusBadge, UserAvatar } from '../components/Badges';
import { formatDate } from '../utils/formatters';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  jobTitle: z.string().trim().max(80).optional().default(''),
  bio: z.string().trim().max(300).optional().default(''),
  avatarColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

const COLOR_SWATCHES = ['#203E63', '#315B88', '#27865F', '#B98227', '#4B5563'];

export default function UserProfilePage() {
  const { user, setUser } = useAuth();
  const [assignedTasks, setAssignedTasks] = useState([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      jobTitle: user?.jobTitle || '',
      bio: user?.bio || '',
      avatarColor: user?.avatarColor || '#203E63',
    },
  });

  const selectedColor = watch('avatarColor');

  useEffect(() => {
    if (!user?._id) return;
    userApi
      .getById(user._id)
      .then((res) => setAssignedTasks(res.assignedTasks || []))
      .catch(() => {});
  }, [user?._id]);

  const onSubmit = async (values) => {
    try {
      const res = await userApi.update(user._id, values);
      setUser(res.user);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update profile'));
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#203E63]">My Profile</h1>
        <p className="text-sm text-slate-500">
          Manage your personal workspace profile and review tasks assigned to you.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="pw-card p-6 text-center">
          <div className="flex justify-center">
            <UserAvatar
              user={{ ...user, avatarColor: selectedColor }}
              size="xl"
              showOnline
              isOnline
            />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#203E63]">{user?.name}</h2>
          <p className="text-xs text-slate-500">{user?.email}</p>
          <div className="mt-3 flex justify-center gap-2">
            <RoleBadge role={user?.role} />
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Workspace: <strong>{user?.workspace?.name}</strong>
          </p>
        </div>

        <div className="pw-card p-6 lg:col-span-2">
          <h2 className="mb-4 text-base font-semibold text-[#203E63]">Profile Information</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#243447]">Full Name</label>
              <input type="text" className="pw-input" {...register('name')} />
              {errors.name && <p className="mt-1 text-xs text-[#A83232]">{errors.name.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#243447]">Job Title</label>
              <input type="text" className="pw-input" {...register('jobTitle')} />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#243447]">Bio</label>
              <textarea rows={3} className="pw-input" {...register('bio')} />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#243447]">
                Avatar Accent Color
              </label>
              <div className="flex items-center gap-2.5">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setValue('avatarColor', hex)}
                    className={`h-8 w-8 rounded-full border-2 transition ${
                      selectedColor === hex ? 'scale-110 border-[#243447]' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Select color ${hex}`}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" disabled={isSubmitting} className="pw-btn-primary">
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="pw-card p-6">
        <h2 className="mb-4 text-base font-semibold text-[#203E63]">
          My Assigned Tasks ({assignedTasks.length})
        </h2>
        {assignedTasks.length === 0 ? (
          <p className="text-sm text-slate-400">You have no assigned tasks right now.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {assignedTasks.map((t) => (
              <Link
                key={t._id}
                to={`/tasks/${t._id}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3.5 hover:border-[#315B88]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#203E63]">{t.title}</p>
                  <p className="text-xs text-slate-400">Due {formatDate(t.dueDate)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
