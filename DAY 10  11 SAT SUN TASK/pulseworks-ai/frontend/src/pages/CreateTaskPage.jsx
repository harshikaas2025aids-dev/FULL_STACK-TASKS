import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import TaskForm from '../components/TaskForm';
import { getErrorMessage, taskApi, uploadApi } from '../services/api';

export default function CreateTaskPage() {
  const navigate = useNavigate();

  const handleCreate = async (payload, attachmentFile) => {
    try {
      const res = await taskApi.create(payload);
      const createdTask = res.task;

      if (attachmentFile && createdTask?._id) {
        try {
          await uploadApi.uploadAttachment(createdTask._id, attachmentFile);
        } catch (uploadErr) {
          toast.error(
            `Task saved, but attachment upload failed: ${getErrorMessage(uploadErr)}`
          );
          navigate(`/tasks/${createdTask._id}`);
          return;
        }
      }

      toast.success('Task created successfully');
      navigate(`/tasks/${createdTask._id}`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to create task'));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          aria-label="Go back"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#203E63]">Create New Task</h1>
          <p className="text-sm text-slate-500">
            Define scope, priority, due date, and optional supporting documentation.
          </p>
        </div>
      </div>

      <div className="pw-card p-6 sm:p-8">
        <TaskForm
          allowInitialAttachment
          submitLabel="Save Task"
          onSubmitTask={handleCreate}
          onCancel={() => navigate('/dashboard')}
        />
      </div>
    </div>
  );
}
