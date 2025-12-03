import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Star, Home, History } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const RatingScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { workoutPlan } = location.state || {};

  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [saving, setSaving] = useState(false);

  if (!workoutPlan) {
    navigate('/body-part');
    return null;
  }

  const emojis = [
    { rating: 1, emoji: '😔', label: 'Poor' },
    { rating: 2, emoji: '😐', label: 'Fair' },
    { rating: 3, emoji: '🙂', label: 'Good' },
    { rating: 4, emoji: '😄', label: 'Great' },
    { rating: 5, emoji: '😎', label: 'Excellent' }
  ];

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setSaving(true);
    try {
      const historyResponse = await axios.post(`${API}/history`, workoutPlan);
      const workoutId = historyResponse.data.id;
      
      await axios.patch(`${API}/history/${workoutId}/rating`, {
        workout_id: workoutId,
        rating
      });
      
      toast.success('Workout saved to history!');
      navigate('/history');
    } catch (error) {
      toast.error('Failed to save workout');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] px-6 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <button
            data-testid="home-btn"
            onClick={() => navigate('/body-part')}
            className="text-zinc-400 hover:text-[#ccff00] transition-colors duration-300"
          >
            <Home className="w-6 h-6" />
          </button>
          
          <button
            data-testid="view-history-btn"
            onClick={() => navigate('/history')}
            className="text-zinc-400 hover:text-[#ccff00] transition-colors duration-300 flex items-center gap-2"
          >
            <History className="w-5 h-5" />
            <span className="font-semibold">HISTORY</span>
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <Star className="w-20 h-20 text-[#ccff00] mx-auto mb-6" />
          
          <h1 className="text-4xl sm:text-5xl font-black mb-4">
            RATE YOUR
            <span className="block text-[#ccff00] mt-2">WORKOUT</span>
          </h1>
          
          <p className="text-xl text-zinc-400 mb-12">
            How did it go?
          </p>

          <div className="glass p-12 mb-8">
            <div className="flex justify-center gap-8 mb-8">
              {emojis.map((item) => (
                <motion.button
                  key={item.rating}
                  data-testid={`rating-${item.rating}`}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  onMouseEnter={() => setHoveredRating(item.rating)}
                  onMouseLeave={() => setHoveredRating(0)}
                  onClick={() => setRating(item.rating)}
                  className={`rating-emoji ${
                    (rating >= item.rating || hoveredRating >= item.rating) ? 'selected' : ''
                  }`}
                >
                  {item.emoji}
                </motion.button>
              ))}
            </div>

            {(rating > 0 || hoveredRating > 0) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <p className="text-2xl font-bold text-[#ccff00]">
                  {emojis[Math.max(rating, hoveredRating) - 1].label}
                </p>
              </motion.div>
            )}
          </div>

          <div className="mb-8 p-6 bg-zinc-900 border border-zinc-800">
            <h3 className="text-lg font-bold mb-4 text-zinc-400">WORKOUT SUMMARY</h3>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-zinc-500 mb-1">Body Parts</div>
                <div className="font-bold uppercase">{workoutPlan.body_parts?.join(', ')}</div>
              </div>
              <div>
                <div className="text-zinc-500 mb-1">Intensity</div>
                <div className="font-bold uppercase">{workoutPlan.intensity}</div>
              </div>
              <div>
                <div className="text-zinc-500 mb-1">Exercises</div>
                <div className="font-bold mono">{workoutPlan.exercises.length}</div>
              </div>
            </div>
          </div>

          <motion.button
            data-testid="submit-rating-btn"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSubmit}
            disabled={rating === 0 || saving}
            className="w-full primary-btn py-5 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {saving ? 'LOGGING...' : 'COMPLETE & LOG WORKOUT'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default RatingScreen;