import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { taskService } from '../services/taskService';
import { formatApiError } from '../services/api';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { CheckCircle, Clock, ListChecks, Calendar } from '@phosphor-icons/react';
import { format, isBefore, startOfDay, addDays } from 'date-fns';

const Overview = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const data = await taskService.getTasks();
      setTasks(data);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = tasks.filter(t => !t.completed).length;
  const totalTasks = tasks.length;

  const today = startOfDay(new Date());
  const upcomingDeadlines = tasks
    .filter(t => !t.completed && new Date(t.dueDate) >= today && new Date(t.dueDate) <= addDays(today, 7))
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  const overdueTasks = tasks.filter(t => !t.completed && isBefore(new Date(t.dueDate), today)).length;

  const pieData = [
    { name: 'Completed', value: completedTasks, color: '#32D74B' },
    { name: 'Pending', value: pendingTasks, color: '#FFD60A' }
  ];

  const priorityData = [
    { priority: 'High', count: tasks.filter(t => t.priority === 'high').length },
    { priority: 'Medium', count: tasks.filter(t => t.priority === 'medium').length },
    { priority: 'Low', count: tasks.filter(t => t.priority === 'low').length }
  ];

  const StatCard = ({ icon: Icon, label, value, color, testId }) => (
    <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6" data-testid={testId}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#71717A] mb-2">{label}</p>
          <p className="text-4xl font-bold text-white" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>{value}</p>
        </div>
        <div className={`p-3 rounded-sm`} style={{ backgroundColor: `${color}20` }}>
          <Icon size={24} weight="duotone" style={{ color }} />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-[#A1A1AA] mt-4">Loading overview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="overview-page">
      <div>
        <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
          Welcome back, {user?.name}!
        </h1>
        <p className="text-[#A1A1AA]">Here's your study progress overview</p>
      </div>

      {error && (
        <div className="p-4 bg-[#FF3B30]/10 border border-[#FF3B30] rounded-sm" data-testid="error-message">
          <p className="text-[#FF3B30] text-sm">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={ListChecks} 
          label="Total Tasks" 
          value={totalTasks} 
          color="#007AFF"
          testId="stat-total-tasks"
        />
        <StatCard 
          icon={CheckCircle} 
          label="Completed" 
          value={completedTasks} 
          color="#32D74B"
          testId="stat-completed-tasks"
        />
        <StatCard 
          icon={Clock} 
          label="Pending" 
          value={pendingTasks} 
          color="#FFD60A"
          testId="stat-pending-tasks"
        />
        <StatCard 
          icon={Calendar} 
          label="Overdue" 
          value={overdueTasks} 
          color="#FF3B30"
          testId="stat-overdue-tasks"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6" data-testid="task-completion-chart">
          <h3 className="text-xl font-semibold text-white mb-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            Task Completion
          </h3>
          {totalTasks > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0F0F11', 
                    border: '1px solid #27272A',
                    borderRadius: '2px',
                    color: '#FFFFFF'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[250px] text-[#71717A]">
              No tasks yet. Create your first task!
            </div>
          )}
        </div>

        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6" data-testid="priority-distribution-chart">
          <h3 className="text-xl font-semibold text-white mb-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            Tasks by Priority
          </h3>
          {totalTasks > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={priorityData}>
                <XAxis 
                  dataKey="priority" 
                  stroke="#71717A"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke="#71717A"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0F0F11', 
                    border: '1px solid #27272A',
                    borderRadius: '2px',
                    color: '#FFFFFF'
                  }}
                  cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                />
                <Bar dataKey="count" fill="#007AFF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[250px] text-[#71717A]">
              No tasks yet. Create your first task!
            </div>
          )}
        </div>
      </div>

      <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6" data-testid="upcoming-deadlines">
        <h3 className="text-xl font-semibold text-white mb-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
          Upcoming Deadlines (Next 7 Days)
        </h3>
        {upcomingDeadlines.length > 0 ? (
          <div className="space-y-2">
            {upcomingDeadlines.map(task => (
              <div 
                key={task._id} 
                className="flex items-center justify-between p-4 bg-[#050505] border border-white/5 rounded-sm hover:border-[#007AFF] transition-colors"
                data-testid={`upcoming-task-${task._id}`}
              >
                <div className="flex-1">
                  <h4 className="text-white font-medium">{task.title}</h4>
                  <p className="text-sm text-[#A1A1AA]">{task.subject}</p>
                </div>
                <div className="text-right">
                  <p className="text-white font-medium">{format(new Date(task.dueDate), 'MMM dd, yyyy')}</p>
                  <span className={`text-xs px-2 py-1 rounded-sm ${
                    task.priority === 'high' ? 'bg-[#FF3B30]/20 text-[#FF3B30]' :
                    task.priority === 'medium' ? 'bg-[#FFD60A]/20 text-[#FFD60A]' :
                    'bg-[#32D74B]/20 text-[#32D74B]'
                  }`}>
                    {task.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-[#71717A]">
            No upcoming deadlines in the next 7 days
          </div>
        )}
      </div>
    </div>
  );
};

export default Overview;
