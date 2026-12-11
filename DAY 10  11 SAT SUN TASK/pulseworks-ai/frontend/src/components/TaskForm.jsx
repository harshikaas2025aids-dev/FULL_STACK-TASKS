import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Upload, X } from 'lucide-react';
import { userApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toDateInputValue } from '../utils/formatters';

const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Task title must be at least 3 characters')
    .max(120, 'Task title cannot exceed 120 characters'),
  description: z
    .string()
    .trim()
    .max(5000, 'Description cannot exceed 5000 characters')
    .optional()
    .default(''),
  status: z.enum(['Pending', 'In Progress', 'Completed']),
  priority: z.enum(['Low', 'Medium', 'High']),
  dueDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Please choose a valid due date',
  }),
  assignedTo: z.string().optional().default(''),
});

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'application/pdf']);
const MAX_SIZE = 5 * 1024 * 1024;

export default function TaskForm({
  initialTask = null,
  onSubmitTask,
  onCancel,
  submitLabel = 'Save Task',
  allowInitialAttachment = false,
}) {
  const { user, isAdmin } = useAuth();
  const [members, setMembers] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: initialTask?.title || '',
      description: initialTask?.description || '',
      status: initialTask?.status || 'Pending',
      priority: initialTask?.priority || 'Medium',
      dueDate: initialTask?.dueDate
        ? toDateInputValue(initialTask.dueDate)
        : toDateInputValue(new Date(Date.now() + 3 * 86400000)),
      assignedTo: initialTask?.assignedTo?._id || initialTask?.assignedTo || '',
    },
  });

  useEffect(() => {
    userApi
      .getMembers()
      .then((res) => setMembers(res.members || []))
      .catch(() => setMembers([]));
  }, []);

  const handleFilePick = (e) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      setFileError('Only PNG, JPG, JPEG, and PDF files are supported.');
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_SIZE) {
      setFileError('File size must not exceed 5 MB.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const onFormSubmit = async (values) => {
    if (fileError) return;
    await onSubmitTask(
      {
        ...values,
        assignedTo: values.assignedTo || null,
      },
      selectedFile
    );
  };

  const assignableOptions = isAdmin
    ? members
    : members.filter((m) => m._id === user?._id);

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5" noValidate>
      <div>
        <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-[#243447]">
          Task Title <span className="text-[#A83232]">*</span>
        </label>
        <input
          id="title"
          type="text"
          placeholder="e.g., Prepare Q4 Enterprise Security Audit Report"
          className="pw-input"
          {...register('title')}
        />
        {errors.title && <p className="mt-1 text-xs text-[#A83232]">{errors.title.message}</p>}
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-[#243447]">
          Description
        </label>
        <textarea
          id="description"
          rows={5}
          placeholder="Outline objectives, acceptance criteria, and key deliverables..."
          className="pw-input resize-y"
          {...register('description')}
        />
        {errors.description && (
          <p className="mt-1 text-xs text-[#A83232]">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="status" className="mb-1.5 block text-sm font-medium text-[#243447]">
            Status
          </label>
          <select id="status" className="pw-input" {...register('status')}>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          {errors.status && <p className="mt-1 text-xs text-[#A83232]">{errors.status.message}</p>}
        </div>

        <div>
          <label htmlFor="priority" className="mb-1.5 block text-sm font-medium text-[#243447]">
            Priority
          </label>
          <select id="priority" className="pw-input" {...register('priority')}>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
          {errors.priority && (
            <p className="mt-1 text-xs text-[#A83232]">{errors.priority.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="dueDate" className="mb-1.5 block text-sm font-medium text-[#243447]">
            Due Date <span className="text-[#A83232]">*</span>
          </label>
          <input id="dueDate" type="date" className="pw-input" {...register('dueDate')} />
          {errors.dueDate && (
            <p className="mt-1 text-xs text-[#A83232]">{errors.dueDate.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="assignedTo" className="mb-1.5 block text-sm font-medium text-[#243447]">
            Assign To
          </label>
          <select id="assignedTo" className="pw-input" {...register('assignedTo')}>
            <option value="">Unassigned</option>
            {assignableOptions.map((member) => (
              <option key={member._id} value={member._id}>
                {member.name} ({member.role})
              </option>
            ))}
          </select>
          {!isAdmin && (
            <p className="mt-1 text-[11px] text-slate-400">
              Members can assign tasks to themselves. Admins can assign to any team member.
            </p>
          )}
        </div>
      </div>

      {allowInitialAttachment && (
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#243447]">
            Optional Attachment <span className="text-xs text-slate-400">(PNG, JPG, JPEG, PDF — max 5 MB)</span>
          </label>
          <div className="flex flex-col gap-2 rounded-lg border border-dashed border-slate-300 bg-[#F4F6FA] p-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#203E63] hover:text-[#315B88]">
              <Upload className="h-4 w-4" />
              <span>{selectedFile ? selectedFile.name : 'Choose a file to attach'}</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.pdf"
                onChange={handleFilePick}
                className="hidden"
              />
            </label>
            {selectedFile && (
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                className="inline-flex items-center gap-1 text-xs text-[#A83232] hover:underline"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
          {fileError && <p className="mt-1 text-xs text-[#A83232]">{fileError}</p>}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
        <button type="button" onClick={onCancel} className="pw-btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting} className="pw-btn-primary">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            submitLabel
          )}
        </button>
      </div>
    </form>
  );
}
