import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Home, Calendar, List, ChevronDown, ChevronUp, Star } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HistoryScreen = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list');
  const [expandedId, setExpandedId] = useState(null);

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
            <Calendar className="w-4 h-4" />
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