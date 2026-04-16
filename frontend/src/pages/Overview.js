import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { taskService } from '../services/taskService';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { CheckCircle, Clock, ListChecks, Calendar, TrendUp } from '@phosphor-icons/react';
import { format, isBefore, startOfDay, addDays } from 'date-fns';

const Overview = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const data = await taskService.getTasks();
        setTasks(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = tasks.filter(t => !t.completed).length;
  const totalTasks = tasks.length;
  const today = startOfDay(new Date());
  const upcomingDeadlines = tasks
    .filter(t => !t.completed && new Date(t.dueDate) >= today && new Date(t.dueDate) <= addDays(today, 7))
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);
  const overdueTasks = tasks.filter(t => !t.completed && isBefore(new Date(t.dueDate), today)).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const pieData = [
    { name: 'Completed', value: completedTasks, color: '#32D74B' },
    { name: 'Pending', value: pendingTasks, color: '#FFD60A' }
  ];

  const priorityData = [
    { priority: 'High', count: tasks.filter(t => t.priority === 'high').length },
    { priority: 'Medium', count: tasks.filter(t => t.priority === 'medium').length },
    { priority: 'Low', count: tasks.filter(t => t.priority === 'low').length }
  ];

  const StatCard = ({ icon: Icon, label, value, color, testId, delay }) => (
    <div className={`bg-[#0F0F11] border border-white/10 rounded-sm p-6 hover:border-[${color}]/50 transition-all duration-300 animate-fadeInUp stagger-${delay}`} data-testid={testId}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#71717A] mb-2">{label}</p>
          <p className="text-4xl font-bold text-white" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>{value}</p>
        </div>
        <div className="p-3 rounded-sm" style={{ backgroundColor: `${color}20` }}>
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
      <div className="animate-fadeInUp">
        <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
          Welcome back, {user?.name}!
        </h1>
        <p className="text-base text-[#A1A1AA]">Here's your study progress overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ListChecks} label="Total Tasks" value={totalTasks} color="#007AFF" testId="stat-total-tasks" delay={1} />
        <StatCard icon={CheckCircle} label="Completed" value={completedTasks} color="#32D74B" testId="stat-completed-tasks" delay={2} />
        <StatCard icon={Clock} label="Pending" value={pendingTasks} color="#FFD60A" testId="stat-pending-tasks" delay={3} />
        <StatCard icon={Calendar} label="Overdue" value={overdueTasks} color="#FF3B30" testId="stat-overdue-tasks" delay={4} />
      </div>

      {/* Completion Progress Bar */}
      <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6 animate-fadeInUp stagger-5" data-testid="completion-progress">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendUp size={20} weight="duotone" className="text-[#007AFF]" />
            <h3 className="text-lg font-semibold text-white" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
              Overall Progress
            </h3>
          </div>
          <span className="text-2xl font-bold text-white" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            {completionRate}%
          </span>
        </div>
        <div className="w-full h-3 bg-[#1A1A1D] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{
              width: `${completionRate}%`,
              background: completionRate >= 75 ? '#32D74B' : completionRate >= 50 ? '#007AFF' : completionRate >= 25 ? '#FFD60A' : '#FF3B30'
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6 animate-fadeInUp stagger-5" data-testid="task-completion-chart">
          <h3 className="text-xl font-semibold text-white mb-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            Task Completion
          </h3>
          {totalTasks > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0F0F11', border: '1px solid #27272A', borderRadius: '2px', color: '#FFFFFF' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {pieData.map(item => (
                  <div key={item.name} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-[#A1A1AA]">{item.name}</span>
                    <span className="text-white font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-[#71717A]">
              No tasks yet. Create your first task!
            </div>
          )}
        </div>

        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6 animate-fadeInUp stagger-6" data-testid="priority-distribution-chart">
          <h3 className="text-xl font-semibold text-white mb-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            Tasks by Priority
          </h3>
          {totalTasks > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={priorityData}>
                <XAxis dataKey="priority" stroke="#71717A" style={{ fontSize: '12px' }} />
                <YAxis stroke="#71717A" style={{ fontSize: '12px' }} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0F0F11', border: '1px solid #27272A', borderRadius: '2px', color: '#FFFFFF' }} cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }} />
                <Bar dataKey="count" fill="#007AFF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-[#71717A]">
              No tasks yet. Create your first task!
            </div>
          )}
        </div>
      </div>

      <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6 animate-fadeInUp" data-testid="upcoming-deadlines">
        <h3 className="text-xl font-semibold text-white mb-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
          Upcoming Deadlines (Next 7 Days)
        </h3>
        {upcomingDeadlines.length > 0 ? (
          <div className="space-y-2">
            {upcomingDeadlines.map((task, i) => (
              <div
                key={task._id}
                className={`flex items-center justify-between p-4 bg-[#050505] border border-white/5 rounded-sm hover:border-[#007AFF] transition-all duration-200 animate-fadeInUp stagger-${i + 1}`}
                data-testid={`upcoming-task-${task._id}`}
              >
                <div className="flex-1 min-w-0">
                  <h4 className="text-white font-medium truncate">{task.title}</h4>
                  <p className="text-sm text-[#A1A1AA]">{task.subject}</p>
                </div>
                <div className="text-right ml-4">
                  <p className="text-white font-medium text-sm">{format(new Date(task.dueDate), 'MMM dd')}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-sm font-semibold ${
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
