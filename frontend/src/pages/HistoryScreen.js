import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Home, Calendar as CalendarIcon, List, ChevronDown, ChevronUp, Star, X } from 'lucide-react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HistoryScreen = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list');
  const [expandedId, setExpandedId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedWorkout, setSelectedWorkout] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API}/history`);
      setHistory(response.data);
    } catch (error) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDateForComparison = (date) => {
    return new Date(date).toDateString();
  };

  const getWorkoutForDate = (date) => {
    const dateStr = formatDateForComparison(date);
    return history.find(item => 
      formatDateForComparison(item.completed_at) === dateStr
    );
  };

  const tileClassName = ({ date, view }) => {
    if (view === 'month') {
      const workout = getWorkoutForDate(date);
      if (workout) {
        return 'has-workout';
      }
    }
    return null;
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    const workout = getWorkoutForDate(date);
    setSelectedWorkout(workout);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#ccff00] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xl font-bold text-[#ccff00]">LOADING HISTORY...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] px-6 py-12">
      <style>{`
        .react-calendar {
          background: #0a0a0a;
          border: 1px solid #27272a;
          color: #ffffff;
          width: 100%;
          max-width: 600px;
          margin: 0 auto;
        }
        .react-calendar__navigation button {
          color: #ccff00;
          font-weight: bold;
          font-size: 1.2rem;
        }
        .react-calendar__navigation button:enabled:hover,
        .react-calendar__navigation button:enabled:focus {
          background-color: #27272a;
        }
        .react-calendar__month-view__weekdays {
          color: #71717a;
          font-weight: bold;
          text-transform: uppercase;
          font-size: 0.875rem;
        }
        .react-calendar__tile {
          color: #ffffff;
          background: transparent;
          padding: 1rem;
          position: relative;
        }
        .react-calendar__tile:enabled:hover,
        .react-calendar__tile:enabled:focus {
          background: #27272a;
        }
        .react-calendar__tile--now {
          background: #18181b;
        }
        .react-calendar__tile--active {
          background: #ccff00 !important;
          color: #000000 !important;
          font-weight: bold;
        }
        .react-calendar__tile.has-workout::after {
          content: '';
          position: absolute;
          bottom: 4px;
          left: 50%;
          transform: translateX(-50%);
          width: 6px;
          height: 6px;
          background: #ccff00;
          border-radius: 50%;
        }
        .react-calendar__month-view__days__day--neighboringMonth {
          color: #3f3f46;
        }
      `}</style>

      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <button
            data-testid="home-btn"
            onClick={() => navigate('/body-part')}
            className="text-zinc-400 hover:text-[#ccff00] transition-colors duration-300"
          >
            <Home className="w-6 h-6" />
          </button>
          
          <div className="flex gap-2">
            <button
              data-testid="view-favorites-btn"
              onClick={() => navigate('/favorites')}
              className="text-zinc-400 hover:text-[#ccff00] transition-colors duration-300 px-4 py-2 border border-zinc-800 hover:border-[#ccff00] font-semibold text-sm"
            >
              FAVORITES
            </button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl sm:text-5xl font-black text-center mb-4">
            WORKOUT
            <span className="block text-[#ccff00] mt-2">HISTORY</span>
          </h1>
          <p className="text-center text-zinc-400">
            {history.length} workouts completed
          </p>
        </motion.div>

        <div className="flex justify-center gap-4 mb-8">
          <button
            data-testid="view-mode-list"
            onClick={() => setViewMode('list')}
            className={`px-6 py-3 border-2 font-bold transition-all duration-300 flex items-center gap-2 ${
              viewMode === 'list'
                ? 'bg-[#ccff00] border-[#ccff00] text-black'
                : 'bg-transparent border-zinc-800 text-white hover:border-[#ccff00]'
            }`}
          >
            <List className="w-4 h-4" />
            LIST
          </button>
          <button
            data-testid="view-mode-calendar"
            onClick={() => setViewMode('calendar')}
            className={`px-6 py-3 border-2 font-bold transition-all duration-300 flex items-center gap-2 ${
              viewMode === 'calendar'
                ? 'bg-[#ccff00] border-[#ccff00] text-black'
                : 'bg-transparent border-zinc-800 text-white hover:border-[#ccff00]'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            CALENDAR
          </button>
        </div>

        {history.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-2xl text-zinc-500 mb-4">No workouts yet</p>
            <button
              onClick={() => navigate('/body-part')}
              className="primary-btn"
            >
              START YOUR FIRST WORKOUT
            </button>
          </div>
        ) : viewMode === 'calendar' ? (
          <div className="grid lg:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex justify-center"
            >
              <Calendar
                onChange={handleDateChange}
                value={selectedDate}
                tileClassName={tileClassName}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {selectedWorkout ? (
                <div className="glass border border-[#ccff00] p-6 relative">
                  <button
                    onClick={() => setSelectedWorkout(null)}
                    className="absolute top-4 right-4 text-zinc-400 hover:text-[#ccff00] transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <h3 className="text-2xl font-black uppercase mb-4 text-[#ccff00]">
                    {formatDate(selectedWorkout.completed_at)}
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 flex-wrap">
                      <span className="px-4 py-2 bg-zinc-900 border border-zinc-800 font-bold uppercase text-sm">
                        {selectedWorkout.workout_plan.body_parts?.join(', ') || selectedWorkout.workout_plan.body_part}
                      </span>
                      <span className="px-4 py-2 bg-zinc-900 border border-zinc-800 font-bold uppercase text-sm">
                        {selectedWorkout.workout_plan.intensity}
                      </span>
                      <span className="px-4 py-2 bg-zinc-900 border border-zinc-800 font-bold mono text-sm">
                        {selectedWorkout.workout_plan.duration} MIN
                      </span>
                    </div>

                    {selectedWorkout.rating && (
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-400 text-sm">Rating:</span>
                        <div className="flex gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-5 h-5 ${
                                i < selectedWorkout.rating ? 'text-[#ccff00] fill-[#ccff00]' : 'text-zinc-700'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-3 mt-6">
                      <h4 className="font-bold text-zinc-400 uppercase text-sm">Exercises:</h4>
                      {selectedWorkout.workout_plan.exercises.map((ex, i) => (
                        <div key={i} className="flex items-center gap-4 bg-zinc-900 p-3 border border-zinc-800">
                          <img
                            src={ex.exercise.gifUrl}
                            alt={ex.exercise.name}
                            className="w-16 h-16 object-cover bg-black"
                          />
                          <div className="flex-1">
                            <div className="font-bold text-sm mb-1">{ex.exercise.name}</div>
                            <div className="text-xs text-zinc-500">
                              {ex.sets} × {ex.reps} • Rest: {ex.rest}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full min-h-[400px] border-2 border-dashed border-zinc-800">
                  <div className="text-center text-zinc-600">
                    <CalendarIcon className="w-16 h-16 mx-auto mb-4" />
                    <p className="text-xl font-bold mb-2">Select a date</p>
                    <p className="text-sm">Choose a date with a workout to see details</p>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item, index) => (
              <motion.div
                key={item.id}
                data-testid={`history-item-${index}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass border border-zinc-800 hover:border-[#ccff00] transition-colors duration-300"
              >
                <div
                  className="p-6 cursor-pointer"
                  onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <h3 className="text-xl font-black uppercase">{item.workout_plan.body_parts?.join(', ') || item.workout_plan.body_part}</h3>
                        <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-sm font-bold">
                          {item.workout_plan.intensity}
                        </span>
                        {item.rating && (
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < item.rating ? 'text-[#ccff00] fill-[#ccff00]' : 'text-zinc-700'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="text-sm text-zinc-500">
                        {formatDate(item.completed_at)} • {item.workout_plan.exercises.length} exercises
                      </div>
                    </div>
                    
                    {expandedId === item.id ? (
                      <ChevronUp className="w-6 h-6 text-[#ccff00]" />
                    ) : (
                      <ChevronDown className="w-6 h-6 text-zinc-500" />
                    )}
                  </div>
                </div>

                {expandedId === item.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="border-t border-zinc-800 p-6 space-y-4"
                  >
                    {item.workout_plan.exercises.map((ex, i) => (
                      <div key={i} className="flex items-center gap-4 bg-zinc-900 p-4 border border-zinc-800">
                        <img
                          src={ex.exercise.gifUrl}
                          alt={ex.exercise.name}
                          className="w-20 h-20 object-cover bg-black"
                        />
                        <div className="flex-1">
                          <div className="font-bold mb-1">{ex.exercise.name}</div>
                          <div className="text-sm text-zinc-500">
                            {ex.sets} × {ex.reps} • Rest: {ex.rest}
                          </div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryScreen;