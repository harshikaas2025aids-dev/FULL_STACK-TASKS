import { useEffect, useState } from 'react';
import { Loader2, Save, Settings as SettingsIcon, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, userApi, workspaceApi } from '../services/api';

export default function SettingsPage() {
  const { user, isAdmin, setUser, refreshUser } = useAuth();

  const [prefs, setPrefs] = useState({
    emailNotifications: user?.preferences?.emailNotifications ?? true,
    realtimeAlerts: user?.preferences?.realtimeAlerts ?? true,
    compactMode: user?.preferences?.compactMode ?? false,
  });

  const [workspaceForm, setWorkspaceForm] = useState({
    name: user?.workspace?.name || '',
    description: user?.workspace?.description || '',
    allowMemberTaskCreation: user?.workspace?.settings?.allowMemberTaskCreation ?? true,
    allowMemberUploads: user?.workspace?.settings?.allowMemberUploads ?? true,
  });

  const [savingUser, setSavingUser] = useState(false);
  const [savingWorkspace, setSavingWorkspace] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      workspaceApi
        .get()
        .then((res) => {
          if (res.workspace) {
            setWorkspaceForm({
              name: res.workspace.name || '',
              description: res.workspace.description || '',
              allowMemberTaskCreation:
                res.workspace.settings?.allowMemberTaskCreation ?? true,
              allowMemberUploads: res.workspace.settings?.allowMemberUploads ?? true,
            });
          }
        })
        .catch(() => {});
    }
  }, [isAdmin]);

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setSavingUser(true);
    try {
      const res = await userApi.update(user._id, { preferences: prefs });
      setUser(res.user);
      toast.success('Notification preferences saved');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to save preferences'));
    } finally {
      setSavingUser(false);
    }
  };

  const handleSaveWorkspace = async (e) => {
    e.preventDefault();
    setSavingWorkspace(true);
    try {
      await workspaceApi.update({
        name: workspaceForm.name,
        description: workspaceForm.description,
        settings: {
          allowMemberTaskCreation: workspaceForm.allowMemberTaskCreation,
          allowMemberUploads: workspaceForm.allowMemberUploads,
        },
      });
      await refreshUser();
      toast.success('Workspace settings updated');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update workspace settings'));
    } finally {
      setSavingWorkspace(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#203E63]">Settings</h1>
        <p className="text-sm text-slate-500">
          Configure your personal alert preferences and workspace policies.
        </p>
      </div>

      {/* Personal Preferences */}
      <form onSubmit={handleSavePreferences} className="pw-card space-y-4 p-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <SettingsIcon className="h-4 w-4 text-[#203E63]" />
          <h2 className="text-base font-semibold text-[#203E63]">Personal Preferences</h2>
        </div>

        <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-3.5">
          <div>
            <p className="text-sm font-medium text-[#243447]">Real-Time Toast Alerts</p>
            <p className="text-xs text-slate-500">
              Show instant in-app notifications when tasks or messages arrive.
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.realtimeAlerts}
            onChange={(e) => setPrefs((p) => ({ ...p, realtimeAlerts: e.target.checked }))}
            className="h-4 w-4 accent-[#203E63]"
          />
        </label>

        <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-3.5">
          <div>
            <p className="text-sm font-medium text-[#243447]">Email Digest Preferences</p>
            <p className="text-xs text-slate-500">
              Receive summary notifications for task assignments and overdue items.
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.emailNotifications}
            onChange={(e) => setPrefs((p) => ({ ...p, emailNotifications: e.target.checked }))}
            className="h-4 w-4 accent-[#203E63]"
          />
        </label>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={savingUser} className="pw-btn-primary">
            {savingUser ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Preferences
              </>
            )}
          </button>
        </div>
      </form>

      {/* Admin Workspace Governance */}
      {isAdmin && (
        <form onSubmit={handleSaveWorkspace} className="pw-card space-y-4 p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Shield className="h-4 w-4 text-[#203E63]" />
            <h2 className="text-base font-semibold text-[#203E63]">
              Workspace Governance (Admin)
            </h2>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#243447]">
              Workspace Name
            </label>
            <input
              type="text"
              value={workspaceForm.name}
              onChange={(e) => setWorkspaceForm((w) => ({ ...w, name: e.target.value }))}
              className="pw-input"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#243447]">
              Workspace Description
            </label>
            <textarea
              rows={2}
              value={workspaceForm.description}
              onChange={(e) => setWorkspaceForm((w) => ({ ...w, description: e.target.value }))}
              className="pw-input"
            />
          </div>

          <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-3.5">
            <div>
              <p className="text-sm font-medium text-[#243447]">Allow Members to Create Tasks</p>
              <p className="text-xs text-slate-500">
                When disabled, only workspace administrators can create new tasks.
              </p>
            </div>
            <input
              type="checkbox"
              checked={workspaceForm.allowMemberTaskCreation}
              onChange={(e) =>
                setWorkspaceForm((w) => ({ ...w, allowMemberTaskCreation: e.target.checked }))
              }
              className="h-4 w-4 accent-[#203E63]"
            />
          </label>

          <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-3.5">
            <div>
              <p className="text-sm font-medium text-[#243447]">
                Allow Members to Upload Attachments
              </p>
              <p className="text-xs text-slate-500">
                Controls whether Member accounts can upload files to authorized tasks.
              </p>
            </div>
            <input
              type="checkbox"
              checked={workspaceForm.allowMemberUploads}
              onChange={(e) =>
                setWorkspaceForm((w) => ({ ...w, allowMemberUploads: e.target.checked }))
              }
              className="h-4 w-4 accent-[#203E63]"
            />
          </label>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={savingWorkspace} className="pw-btn-primary">
              {savingWorkspace ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Update Workspace
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
