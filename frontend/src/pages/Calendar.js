import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { taskService } from '../services/taskService';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, startOfWeek, endOfWeek } from 'date-fns';
import { CaretLeft, CaretRight, CheckCircle } from '@phosphor-icons/react';

const CalendarPage = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const fetchTasks = useCallback(async () => {
    try {
      const data = await taskService.getTasks();
      setTasks(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart);
    const calEnd = endOfWeek(monthEnd);
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentMonth]);

  const getTasksForDate = useCallback((date) => tasks.filter(task => isSameDay(new Date(task.dueDate), date)), [tasks]);
  const selectedDateTasks = getTasksForDate(selectedDate);

  return (
    <div className="space-y-6" data-testid="calendar-page">
      <div className="animate-fadeInUp">
        <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
          Calendar
        </h1>
        <p className="text-base text-[#A1A1AA]">View your tasks by date</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-2 bg-[#0F0F11] border border-white/10 rounded-sm p-6 animate-fadeInUp stagger-1">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-white" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <div className="flex gap-1">
              <button
                onClick={() => setCurrentMonth(new Date())}
                data-testid="today-button"
                className="px-3 py-1.5 text-sm text-[#007AFF] border border-[#007AFF] rounded-sm hover:bg-[#007AFF]/10 transition-colors mr-2"
              >
                Today
              </button>
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                data-testid="prev-month-button"
                className="p-2 text-[#A1A1AA] hover:text-white hover:bg-[#1A1A1D] rounded-sm transition-colors"
              >
                <CaretLeft size={20} weight="bold" />
              </button>
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                data-testid="next-month-button"
                className="p-2 text-[#A1A1AA] hover:text-white hover:bg-[#1A1A1D] rounded-sm transition-colors"
              >
                <CaretRight size={20} weight="bold" />
              </button>
            </div>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs font-semibold uppercase tracking-wider text-[#71717A] py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day) => {
              const dayKey = format(day, 'yyyy-MM-dd');
              const dayTasks = getTasksForDate(day);
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isSelected = isSameDay(day, selectedDate);
              const isToday = isSameDay(day, new Date());
              const hasOverdue = dayTasks.some(t => !t.completed && new Date(t.dueDate) < new Date());

              return (
                <button
                  key={dayKey}
                  onClick={() => setSelectedDate(day)}
                  data-testid={`calendar-day-${dayKey}`}
                  className={`
                    aspect-square p-1 rounded-sm border transition-all duration-200 relative flex flex-col items-center justify-start pt-1.5
                    ${isSelected
                      ? 'bg-[#007AFF] border-[#007AFF] text-white'
                      : isToday
                      ? 'border-white/40 text-white bg-white/5'
                      : isCurrentMonth
                      ? 'border-white/5 text-white hover:border-[#007AFF]/50 hover:bg-[#007AFF]/5'
                      : 'border-transparent text-[#3f3f46]'
                    }
                  `}
                >
                  <span className="text-sm font-medium">{format(day, 'd')}</span>
                  {dayTasks.length > 0 && (
                    <div className="flex gap-0.5 mt-1">
                      {dayTasks.slice(0, 3).map((t) => (
                        <div
                          key={t._id}
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-white' :
                            t.completed ? 'bg-[#32D74B]' :
                            hasOverdue ? 'bg-[#FF3B30]' : 'bg-[#007AFF]'
                          }`}
                        />
                      ))}
                      {dayTasks.length > 3 && (
                        <span className={`text-[8px] ml-0.5 ${isSelected ? 'text-white' : 'text-[#71717A]'}`}>+{dayTasks.length - 3}</span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Panel */}
        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6 animate-fadeInUp stagger-2">
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#71717A] mb-1">Selected Date</p>
            <h3 className="text-xl font-semibold text-white" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
              {format(selectedDate, 'EEEE')}
            </h3>
            <p className="text-[#A1A1AA]">{format(selectedDate, 'MMMM dd, yyyy')}</p>
          </div>

          <div className="border-t border-white/10 pt-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#71717A] mb-3">
              {selectedDateTasks.length} Task{selectedDateTasks.length !== 1 ? 's' : ''}
            </p>

            {loading ? (
              <div className="text-center py-8">
                <div className="w-10 h-10 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin mx-auto"></div>
              </div>
            ) : selectedDateTasks.length === 0 ? (
              <div className="text-center py-8 text-[#71717A] text-sm">
                No tasks on this date
              </div>
            ) : (
              <div className="space-y-3" data-testid="selected-date-tasks">
                {selectedDateTasks.map(task => (
                  <div
                    key={task._id}
                    data-testid={`calendar-task-${task._id}`}
                    className="p-3 bg-[#050505] border border-white/5 rounded-sm hover:border-[#007AFF]/30 transition-colors"
                  >
                    <div className="flex items-start gap-2">
                      {task.completed && <CheckCircle size={16} weight="fill" className="text-[#32D74B] mt-0.5 shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <h4 className={`font-medium text-sm ${task.completed ? 'text-[#71717A] line-through' : 'text-white'}`}>
                          {task.title}
                        </h4>
                        <p className="text-xs text-[#A1A1AA] mt-0.5">{task.subject}</p>
                      </div>
                    </div>
                    <div className="mt-2">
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;
