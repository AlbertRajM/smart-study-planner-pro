import React, { useState, useEffect, useCallback } from 'react';
import { taskService } from '../services/taskService';
import { formatApiError } from '../services/api';
import { useToast } from '../components/ToastProvider';
import { Plus, Pencil, Trash, CheckCircle, Circle, Funnel, SortAscending, MagnifyingGlass, X } from '@phosphor-icons/react';
import { format } from 'date-fns';

const StudyPlanner = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('date');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '', subject: '', description: '', dueDate: '', priority: 'medium'
  });
  const toast = useToast();

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await taskService.getTasks(filter, sort);
      setTasks(data);
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setLoading(false);
    }
  }, [filter, sort, toast]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = tasks.filter(t => {
    if (!search) return true;
    const q = search.toLowerCase();
    return t.title.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q));
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await taskService.updateTask(editingTask._id, formData);
        toast.success('Task updated successfully');
      } else {
        await taskService.createTask(formData);
        toast.success('Task created successfully');
      }
      setShowModal(false);
      resetForm();
      fetchTasks();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      await taskService.updateTask(task._id, { completed: !task.completed });
      toast.success(task.completed ? 'Task marked as pending' : 'Task completed!');
      fetchTasks();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskService.deleteTask(id);
        toast.success('Task deleted successfully');
        fetchTasks();
      } catch (err) {
        toast.error(formatApiError(err));
      }
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      subject: task.subject,
      description: task.description,
      dueDate: task.dueDate.split('T')[0],
      priority: task.priority
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({ title: '', subject: '', description: '', dueDate: '', priority: 'medium' });
    setEditingTask(null);
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'text-[#FF3B30] bg-[#FF3B30]/20';
      case 'medium': return 'text-[#FFD60A] bg-[#FFD60A]/20';
      case 'low': return 'text-[#32D74B] bg-[#32D74B]/20';
      default: return 'text-[#A1A1AA] bg-[#A1A1AA]/20';
    }
  };

  return (
    <div className="space-y-6" data-testid="study-planner-page">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fadeInUp">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            Study Planner
          </h1>
          <p className="text-base text-[#A1A1AA]">Manage your tasks and deadlines</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          data-testid="add-task-button"
          className="flex items-center gap-2 px-5 py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors duration-200 shrink-0"
        >
          <Plus size={20} weight="bold" />
          Add Task
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-4 animate-fadeInUp stagger-1">
        <div className="relative flex-1">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" size={20} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="search-tasks-input"
            className="w-full pl-10 pr-10 py-2.5 bg-[#0F0F11] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] placeholder-[#71717A] transition-colors"
            placeholder="Search tasks by title, subject, or description..."
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white">
              <X size={16} />
            </button>
          )}
        </div>

        <div className="flex gap-3">
          <div className="flex items-center gap-2">
            <Funnel size={18} className="text-[#71717A]" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              data-testid="filter-select"
              className="px-3 py-2.5 bg-[#0F0F11] border border-[#27272A] rounded-sm text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
            >
              <option value="all">All</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <SortAscending size={18} className="text-[#71717A]" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              data-testid="sort-select"
              className="px-3 py-2.5 bg-[#0F0F11] border border-[#27272A] rounded-sm text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
            >
              <option value="date">By Date</option>
              <option value="priority">By Priority</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task count indicator */}
      <div className="text-sm text-[#71717A] animate-fadeInUp stagger-2">
        Showing {filteredTasks.length} of {tasks.length} tasks
      </div>

      {/* Task List */}
      <div className="bg-[#0F0F11] border border-white/10 rounded-sm overflow-hidden animate-fadeInUp stagger-2">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-[#A1A1AA] mt-4">Loading tasks...</p>
            </div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-16">
            <ListCheckIcon />
            <p className="text-[#71717A] mt-2">
              {search ? 'No tasks match your search' : 'No tasks found. Create your first task!'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/5" data-testid="task-list">
            {filteredTasks.map((task, i) => (
              <div
                key={task._id}
                data-testid={`task-item-${task._id}`}
                className="p-4 hover:bg-[#1A1A1D] transition-all duration-200 group"
              >
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => handleToggleComplete(task)}
                    data-testid={`toggle-complete-${task._id}`}
                    className="mt-1 transition-transform duration-200 hover:scale-110"
                  >
                    {task.completed ? (
                      <CheckCircle size={24} weight="fill" className="text-[#32D74B]" />
                    ) : (
                      <Circle size={24} weight="bold" className="text-[#71717A] hover:text-[#007AFF]" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className={`text-base font-semibold ${task.completed ? 'text-[#71717A] line-through' : 'text-white'}`}>
                        {task.title}
                      </h3>
                      <span className={`text-xs px-2 py-0.5 rounded-sm font-semibold ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                      {task.completed && (
                        <span className="text-xs px-2 py-0.5 rounded-sm font-semibold bg-[#32D74B]/20 text-[#32D74B]">
                          done
                        </span>
                      )}
                    </div>
                    <p className="text-[#A1A1AA] text-sm">{task.subject}</p>
                    {task.description && (
                      <p className="text-[#71717A] text-sm mt-1 line-clamp-2">{task.description}</p>
                    )}
                    <p className="text-[#71717A] text-xs mt-2">
                      Due: {format(new Date(task.dueDate), 'MMM dd, yyyy')}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={() => handleEdit(task)}
                      data-testid={`edit-task-${task._id}`}
                      className="p-2 text-[#007AFF] hover:bg-[#007AFF]/10 rounded-sm transition-colors"
                    >
                      <Pencil size={18} weight="duotone" />
                    </button>
                    <button
                      onClick={() => handleDelete(task._id)}
                      data-testid={`delete-task-${task._id}`}
                      className="p-2 text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-sm transition-colors"
                    >
                      <Trash size={18} weight="duotone" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Task Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn" data-testid="task-modal" onClick={() => { setShowModal(false); resetForm(); }}>
          <div className="bg-[#0F0F11] border border-[#27272A] rounded-sm w-full max-w-md max-h-[90vh] overflow-y-auto animate-scaleIn" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
                {editingTask ? 'Edit Task' : 'Add New Task'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#71717A] mb-2">Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    data-testid="task-title-input"
                    className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] transition-colors"
                    placeholder="e.g., Study Chapter 5"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#71717A] mb-2">Subject *</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    data-testid="task-subject-input"
                    className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] transition-colors"
                    placeholder="e.g., Mathematics"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#71717A] mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    data-testid="task-description-input"
                    className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] min-h-[80px] resize-y transition-colors"
                    placeholder="Optional description..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#71717A] mb-2">Due Date *</label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                      data-testid="task-duedate-input"
                      className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#71717A] mb-2">Priority</label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({...formData, priority: e.target.value})}
                      data-testid="task-priority-select"
                      className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] transition-colors"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" data-testid="task-submit-button" className="flex-1 py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors duration-200">
                    {editingTask ? 'Update Task' : 'Create Task'}
                  </button>
                  <button type="button" onClick={() => { setShowModal(false); resetForm(); }} data-testid="task-cancel-button" className="flex-1 py-3 bg-[#1A1A1D] text-white font-semibold rounded-sm hover:bg-[#27272A] transition-colors duration-200">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ListCheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 256 256" className="text-[#71717A] mx-auto">
    <path fill="currentColor" d="M224 128a8 8 0 0 1-8 8h-88a8 8 0 0 1 0-16h88a8 8 0 0 1 8 8Zm-96-56h88a8 8 0 0 0 0-16h-88a8 8 0 0 0 0 16Zm88 112h-88a8 8 0 0 0 0 16h88a8 8 0 0 0 0-16ZM82.34 42.34 56 68.69 45.66 58.34a8 8 0 0 0-11.32 11.32l16 16a8 8 0 0 0 11.32 0l32-32a8 8 0 0 0-11.32-11.32Zm0 64L56 132.69l-10.34-10.35a8 8 0 0 0-11.32 11.32l16 16a8 8 0 0 0 11.32 0l32-32a8 8 0 0 0-11.32-11.32Zm0 64L56 196.69l-10.34-10.35a8 8 0 0 0-11.32 11.32l16 16a8 8 0 0 0 11.32 0l32-32a8 8 0 0 0-11.32-11.32Z"/>
  </svg>
);

export default StudyPlanner;
