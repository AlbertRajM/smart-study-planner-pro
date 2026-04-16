import React, { useState, useEffect } from 'react';
import { taskService } from '../services/taskService';
import { formatApiError } from '../services/api';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, startOfWeek, endOfWeek } from 'date-fns';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';

const Calendar = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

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

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const getTasksForDate = (date) => {
    return tasks.filter(task => isSameDay(new Date(task.dueDate), date));
  };

  const selectedDateTasks = getTasksForDate(selectedDate);

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  return (
    <div className="space-y-6" data-testid="calendar-page">
      <div>
        <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
          Calendar
        </h1>
        <p className="text-[#A1A1AA]">View your tasks by date</p>
      </div>

      {error && (
        <div className="p-4 bg-[#FF3B30]/10 border border-[#FF3B30] rounded-sm" data-testid="error-message">
          <p className="text-[#FF3B30] text-sm">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#0F0F11] border border-white/10 rounded-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-white" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <div className="flex gap-2">
              <button
                onClick={goToPreviousMonth}
                data-testid="prev-month-button"
                className="p-2 text-[#A1A1AA] hover:text-white hover:bg-[#1A1A1D] rounded-sm transition-colors"
              >
                <CaretLeft size={20} weight="bold" />
              </button>
              <button
                onClick={goToNextMonth}
                data-testid="next-month-button"
                className="p-2 text-[#A1A1AA] hover:text-white hover:bg-[#1A1A1D] rounded-sm transition-colors"
              >
                <CaretRight size={20} weight="bold" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs font-semibold uppercase tracking-wider text-[#71717A] py-2">
                {day}
              </div>
            ))}

            {calendarDays.map((day, index) => {
              const dayTasks = getTasksForDate(day);
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isSelected = isSameDay(day, selectedDate);
              const isToday = isSameDay(day, new Date());

              return (
                <button
                  key={index}
                  onClick={() => setSelectedDate(day)}
                  data-testid={`calendar-day-${format(day, 'yyyy-MM-dd')}`}
                  className={`
                    aspect-square p-2 rounded-sm border transition-colors relative
                    ${
                      isSelected
                        ? 'bg-[#007AFF] border-[#007AFF] text-white'
                        : isToday
                        ? 'border-white text-white'
                        : isCurrentMonth
                        ? 'border-white/5 text-white hover:border-[#007AFF] hover:bg-[#007AFF]/10'
                        : 'border-transparent text-[#71717A]'
                    }
                  `}
                >
                  <span className="text-sm font-medium">{format(day, 'd')}</span>
                  {dayTasks.length > 0 && (
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                      {dayTasks.slice(0, 3).map((_, i) => (
                        <div key={i} className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-[#007AFF]'}`} />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6">
          <h3 className="text-xl font-semibold text-white mb-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            {format(selectedDate, 'MMMM dd, yyyy')}
          </h3>

          {loading ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          ) : selectedDateTasks.length === 0 ? (
            <div className="text-center py-8 text-[#71717A]">
              No tasks on this date
            </div>
          ) : (
            <div className="space-y-3" data-testid="selected-date-tasks">
              {selectedDateTasks.map(task => (
                <div
                  key={task._id}
                  data-testid={`task-${task._id}`}
                  className="p-4 bg-[#050505] border border-white/5 rounded-sm"
                >
                  <h4 className={`font-semibold mb-1 ${task.completed ? 'text-[#71717A] line-through' : 'text-white'}`}>
                    {task.title}
                  </h4>
                  <p className="text-sm text-[#A1A1AA] mb-2">{task.subject}</p>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-sm font-semibold ${
                      task.priority === 'high' ? 'bg-[#FF3B30]/20 text-[#FF3B30]' :
                      task.priority === 'medium' ? 'bg-[#FFD60A]/20 text-[#FFD60A]' :
                      'bg-[#32D74B]/20 text-[#32D74B]'
                    }`}>
                      {task.priority}
                    </span>
                    {task.completed && (
                      <span className="text-xs px-2 py-1 rounded-sm font-semibold bg-[#32D74B]/20 text-[#32D74B]">
                        Completed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calendar;