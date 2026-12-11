import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import TaskForm from '../components/TaskForm';
import { getErrorMessage, taskApi } from '../services/api';

export default function EditTaskPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    taskApi
      .get(id)
      .then((res) => setTask(res.task))
      .catch((error) => {
        toast.error(getErrorMessage(error, 'Unable to load task'));
        navigate('/tasks');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleUpdate = async (payload) => {
    try {
      await taskApi.update(id, payload);
      toast.success('Task updated successfully');
      navigate(`/tasks/${id}`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update task'));
    }
  };

  if (loading) {
    return <div className="pw-card p-8 text-center text-sm text-slate-500">Loading task...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(`/tasks/${id}`)}
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          aria-label="Back to task"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#203E63]">Edit Task</h1>
          <p className="text-sm text-slate-500">Update task specifications and status.</p>
        </div>
      </div>

      <div className="pw-card p-6 sm:p-8">
        <TaskForm
          initialTask={task}
          submitLabel="Update Task"
          onSubmitTask={handleUpdate}
          onCancel={() => navigate(`/tasks/${id}`)}
        />
      </div>
    </div>
  );
}
