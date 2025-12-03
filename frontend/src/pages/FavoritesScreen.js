import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Home, Heart, Trash2, History } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const FavoritesScreen = () => {
  const navigate = useNavigate();
  const [favoriteExercises, setFavoriteExercises] = useState([]);
  const [favoritePlans, setFavoritePlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const [exercisesRes, plansRes] = await Promise.all([
        axios.get(`${API}/favorites/exercises`),
        axios.get(`${API}/favorites/plans`)
      ]);
      setFavoriteExercises(exercisesRes.data);
      setFavoritePlans(plansRes.data);
    } catch (error) {
      toast.error('Failed to load favorites');
    } finally {
      setLoading(false);
    }
  };

  const removeFavoriteExercise = async (exerciseId) => {
    try {
      await axios.delete(`${API}/favorites/exercises/${exerciseId}`);
      setFavoriteExercises(prev => prev.filter(fav => fav.exercise.id !== exerciseId));
      toast.success('Removed from favorites');
    } catch (error) {
      toast.error('Failed to remove');
    }
  };

  const removeFavoritePlan = async (planId) => {
    try {
      await axios.delete(`${API}/favorites/plans/${planId}`);
      setFavoritePlans(prev => prev.filter(fav => fav.workout_plan.id !== planId));
      toast.success('Removed from favorites');
    } catch (error) {
      toast.error('Failed to remove');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#ccff00] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xl font-bold text-[#ccff00]">LOADING FAVORITES...</p>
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
          
          <button
            data-testid="view-history-btn"
            onClick={() => navigate('/history')}
            className="text-zinc-400 hover:text-[#ccff00] transition-colors duration-300 px-4 py-2 border border-zinc-800 hover:border-[#ccff00] font-semibold text-sm flex items-center gap-2"
          >
            <History className="w-4 h-4" />
            HISTORY
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl sm:text-5xl font-black text-center mb-4">
            YOUR
            <span className="block text-[#ccff00] mt-2">FAVORITES</span>
          </h1>
        </motion.div>

        <Tabs defaultValue="exercises" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8 bg-zinc-900 border border-zinc-800 p-1">
            <TabsTrigger
              data-testid="tab-exercises"
              value="exercises"
              className="data-[state=active]:bg-[#ccff00] data-[state=active]:text-black font-bold uppercase"
            >
              Exercises ({favoriteExercises.length})
            </TabsTrigger>
            <TabsTrigger
              data-testid="tab-plans"
              value="plans"
              className="data-[state=active]:bg-[#ccff00] data-[state=active]:text-black font-bold uppercase"
            >
              Plans ({favoritePlans.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="exercises">
            {favoriteExercises.length === 0 ? (
              <div className="text-center py-20">
                <Heart className="w-20 h-20 text-zinc-700 mx-auto mb-4" />
                <p className="text-2xl text-zinc-500">No favorite exercises yet</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {favoriteExercises.map((fav, index) => (
                  <motion.div
                    key={fav.id}
                    data-testid={`favorite-exercise-${index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="glass border border-zinc-800 hover:border-[#ccff00] transition-colors duration-300 p-6"
                  >
                    <div className="flex gap-4">
                      <img
                        src={fav.exercise.gifUrl}
                        alt={fav.exercise.name}
                        className="w-32 h-32 object-cover bg-zinc-900"
                      />
                      <div className="flex-1">
                        <h3 className="text-xl font-black mb-2">{fav.exercise.name}</h3>
                        <div className="space-y-1 text-sm mb-4">
                          <div className="text-zinc-500">
                            Target: <span className="text-white font-bold">{fav.exercise.target}</span>
                          </div>
                          <div className="text-zinc-500">
                            Equipment: <span className="text-white font-bold">{fav.exercise.equipment}</span>
                          </div>
                        </div>
                        <button
                          data-testid={`remove-exercise-${index}`}
                          onClick={() => removeFavoriteExercise(fav.exercise.id)}
                          className="text-red-500 hover:text-red-400 transition-colors duration-300 flex items-center gap-2 text-sm font-semibold"
                        >
                          <Trash2 className="w-4 h-4" />
                          REMOVE
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="plans">
            {favoritePlans.length === 0 ? (
              <div className="text-center py-20">
                <Heart className="w-20 h-20 text-zinc-700 mx-auto mb-4" />
                <p className="text-2xl text-zinc-500">No favorite plans yet</p>
              </div>
            ) : (
              <div className="space-y-6">
                {favoritePlans.map((fav, index) => (
                  <motion.div
                    key={fav.id}
                    data-testid={`favorite-plan-${index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="glass border border-zinc-800 hover:border-[#ccff00] transition-colors duration-300 p-6"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-2xl font-black uppercase mb-2">
                          {fav.workout_plan.body_parts?.join(', ') || fav.workout_plan.body_part}
                        </h3>
                        <div className="flex gap-2 flex-wrap">
                          <span className="px-3 py-1 bg-[#ccff00] text-black text-sm font-bold">
                            {fav.workout_plan.intensity}
                          </span>
                          <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-sm font-bold">
                            {fav.workout_plan.duration} MIN
                          </span>
                          <span className="px-3 py-1 bg-zinc-800 text-zinc-300 text-sm font-bold">
                            {fav.workout_plan.exercises.length} EXERCISES
                          </span>
                        </div>
                      </div>
                      <button
                        data-testid={`remove-plan-${index}`}
                        onClick={() => removeFavoritePlan(fav.workout_plan.id)}
                        className="text-red-500 hover:text-red-400 transition-colors duration-300"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {fav.workout_plan.exercises.map((ex, i) => (
                        <div key={i} className="text-center">
                          <img
                            src={ex.exercise.gifUrl}
                            alt={ex.exercise.name}
                            className="w-full aspect-square object-cover bg-zinc-900 mb-2"
                          />
                          <div className="text-xs font-semibold truncate">{ex.exercise.name}</div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default FavoritesScreen;
