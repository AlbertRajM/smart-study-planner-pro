import React, { useState, useEffect } from 'react';
import { taskService } from '../services/taskService';
import { formatApiError } from '../services/api';
import { Plus, Pencil, Trash, CheckCircle, Circle, Funnel, SortAscending } from '@phosphor-icons/react';
import { format } from 'date-fns';

const StudyPlanner = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('date');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    description: '',
    dueDate: '',
    priority: 'medium'
  });

  useEffect(() => {
    fetchTasks();
  }, [filter, sort]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await taskService.getTasks(filter, sort);
      setTasks(data);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await taskService.updateTask(editingTask._id, formData);
      } else {
        await taskService.createTask(formData);
      }
      setShowModal(false);
      resetForm();
      fetchTasks();
    } catch (err) {
      setError(formatApiError(err));
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      await taskService.updateTask(task._id, { completed: !task.completed });
      fetchTasks();
    } catch (err) {
      setError(formatApiError(err));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskService.deleteTask(id);
        fetchTasks();
      } catch (err) {
        setError(formatApiError(err));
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
    setFormData({
      title: '',
      subject: '',
      description: '',
      dueDate: '',
      priority: 'medium'
    });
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            Study Planner
          </h1>
          <p className="text-[#A1A1AA]">Manage your tasks and deadlines</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          data-testid="add-task-button"
          className="flex items-center gap-2 px-4 py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors"
        >
          <Plus size={20} weight="bold" />
          Add Task
        </button>
      </div>

      {error && (
        <div className="p-4 bg-[#FF3B30]/10 border border-[#FF3B30] rounded-sm" data-testid="error-message">
          <p className="text-[#FF3B30] text-sm">{error}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <Funnel size={20} className="text-[#A1A1AA]" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            data-testid="filter-select"
            className="px-4 py-2 bg-[#0F0F11] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
          >
            <option value="all">All Tasks</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <SortAscending size={20} className="text-[#A1A1AA]" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            data-testid="sort-select"
            className="px-4 py-2 bg-[#0F0F11] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
          >
            <option value="date">Sort by Date</option>
            <option value="priority">Sort by Priority</option>
          </select>
        </div>
      </div>

      <div className="bg-[#0F0F11] border border-white/10 rounded-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-[#A1A1AA] mt-4">Loading tasks...</p>
            </div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[#71717A]">No tasks found. Create your first task!</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5" data-testid="task-list">
            {tasks.map(task => (
              <div 
                key={task._id}
                data-testid={`task-item-${task._id}`}
                className="p-4 hover:bg-[#1A1A1D] transition-colors"
              >
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => handleToggleComplete(task)}
                    data-testid={`toggle-complete-${task._id}`}
                    className="mt-1 text-[#007AFF] hover:text-[#3395FF] transition-colors"
                  >
                    {task.completed ? (
                      <CheckCircle size={24} weight="fill" />
                    ) : (
                      <Circle size={24} weight="bold" />
                    )}
                  </button>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className={`text-lg font-semibold ${task.completed ? 'text-[#71717A] line-through' : 'text-white'}`}>
                        {task.title}
                      </h3>
                      <span className={`text-xs px-2 py-1 rounded-sm font-semibold ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>
                    <p className="text-[#A1A1AA] text-sm mb-1">{task.subject}</p>
                    {task.description && (
                      <p className="text-[#71717A] text-sm mb-2">{task.description}</p>
                    )}
                    <p className="text-[#A1A1AA] text-xs">
                      Due: {format(new Date(task.dueDate), 'MMM dd, yyyy')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEdit(task)}
                      data-testid={`edit-task-${task._id}`}
                      className="p-2 text-[#007AFF] hover:bg-[#007AFF]/20 rounded-sm transition-colors"
                    >
                      <Pencil size={20} weight="duotone" />
                    </button>
                    <button
                      onClick={() => handleDelete(task._id)}
                      data-testid={`delete-task-${task._id}`}
                      className="p-2 text-[#FF3B30] hover:bg-[#FF3B30]/20 rounded-sm transition-colors"
                    >
                      <Trash size={20} weight="duotone" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4" data-testid="task-modal">
          <div className="bg-[#0F0F11] border border-[#27272A] rounded-sm w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
                {editingTask ? 'Edit Task' : 'Add New Task'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    data-testid="task-title-input"
                    className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Subject *</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    data-testid="task-subject-input"
                    className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    data-testid="task-description-input"
                    className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] min-h-[100px]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Due Date *</label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                    data-testid="task-duedate-input"
                    className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    data-testid="task-priority-select"
                    className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    data-testid="task-submit-button"
                    className="flex-1 py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors"
                  >
                    {editingTask ? 'Update Task' : 'Create Task'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowModal(false); resetForm(); }}
                    data-testid="task-cancel-button"
                    className="flex-1 py-3 bg-[#1A1A1D] text-white font-semibold rounded-sm hover:bg-[#27272A] transition-colors"
                  >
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

export default StudyPlanner;
