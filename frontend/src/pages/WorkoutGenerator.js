import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { 
  ArrowLeft, Shuffle, RefreshCw, Star, Save, 
  Clock, Dumbbell, Target, Home, Heart 
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const WorkoutGenerator = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { bodyParts, intensity, duration } = location.state || {};

  const [workoutPlan, setWorkoutPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [swapping, setSwapping] = useState(null);

  useEffect(() => {
    if (!bodyParts || !intensity || !duration) {
      navigate('/body-part');
      return;
    }
    generateWorkout();
  }, []);

  const generateWorkout = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/workouts/generate`, {
        body_parts: bodyParts,
        intensity,
        duration
      });
      setWorkoutPlan(response.data);
    } catch (error) {
      toast.error('Failed to generate workout');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleShuffle = () => {
    generateWorkout();
    toast.success('New workout generated!');
  };

  const handleSwapExercise = async (exerciseId) => {
    setSwapping(exerciseId);
    try {
      const response = await axios.post(`${API}/workouts/swap-exercise`, {
        body_parts: bodyParts,
        exercise_id: exerciseId
      });
      
      const newExercise = response.data.exercise;
      const setsRepsRest = workoutPlan.exercises.find(ex => ex.exercise.id === exerciseId);
      
      setWorkoutPlan(prev => ({
        ...prev,
        exercises: prev.exercises.map(ex =>
          ex.exercise.id === exerciseId
            ? { ...ex, exercise: newExercise }
            : ex
        )
      }));
      
      toast.success('Exercise swapped!');
    } catch (error) {
      toast.error('Failed to swap exercise');
    } finally {
      setSwapping(null);
    }
  };

  const handleFavoriteExercise = async (exercise) => {
    try {
      await axios.post(`${API}/favorites/exercises`, exercise);
      toast.success('Added to favorites!');
    } catch (error) {
      if (error.response?.status === 400) {
        toast.info('Already in favorites');
      } else {
        toast.error('Failed to add to favorites');
      }
    }
  };

  const handleSavePlan = async () => {
    try {
      await axios.post(`${API}/favorites/plans`, workoutPlan);
      toast.success('Workout plan saved!');
    } catch (error) {
      toast.error('Failed to save plan');
    }
  };

  const handleFinishWorkout = () => {
    navigate('/rating', { state: { workoutPlan } });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#ccff00] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xl font-bold text-[#ccff00]">GENERATING WORKOUT...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <button
            data-testid="back-btn"
            onClick={() => navigate('/intensity', { state: { bodyParts } })}
            className="text-zinc-400 hover:text-[#ccff00] transition-colors duration-300 flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">BACK</span>
          </button>

          <button
            data-testid="nav-home-btn"
            onClick={() => navigate('/body-part')}
            className="text-zinc-400 hover:text-[#ccff00] transition-colors duration-300"
          >
            <Home className="w-6 h-6" />
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl sm:text-5xl font-black text-center mb-4">
            YOUR <span className="text-[#ccff00]">WORKOUT</span>
          </h1>
          
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <div className="flex items-center gap-2 bg-zinc-900 px-4 py-2 border border-zinc-800">
              <Target className="w-4 h-4 text-[#ccff00]" />
              <span className="text-zinc-400">Target:</span>
              <span className="font-bold uppercase">{bodyParts?.join(', ')}</span>
            </div>
            <div className="flex items-center gap-2 bg-zinc-900 px-4 py-2 border border-zinc-800">
              <Dumbbell className="w-4 h-4 text-[#ccff00]" />
              <span className="text-zinc-400">Intensity:</span>
              <span className="font-bold uppercase">{intensity}</span>
            </div>
            <div className="flex items-center gap-2 bg-zinc-900 px-4 py-2 border border-zinc-800">
              <Clock className="w-4 h-4 text-[#ccff00]" />
              <span className="text-zinc-400">Duration:</span>
              <span className="font-bold mono">{duration} MIN</span>
            </div>
          </div>
        </motion.div>

        <div className="flex flex-wrap gap-4 justify-center mb-8">
          <motion.button
            data-testid="shuffle-workout-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleShuffle}
            className="secondary-btn flex items-center gap-2"
          >
            <Shuffle className="w-4 h-4" />
            SHUFFLE ALL
          </motion.button>
          
          <motion.button
            data-testid="save-plan-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSavePlan}
            className="secondary-btn flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            SAVE PLAN
          </motion.button>
        </div>

        <div className="grid gap-6 mb-12">
          {workoutPlan?.exercises.map((workoutEx, index) => (
            <motion.div
              key={`${workoutEx.exercise.id}-${index}`}
              data-testid={`exercise-card-${index}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="exercise-card p-6 grid md:grid-cols-3 gap-6"
            >
              <div className="md:col-span-1">
                <img
                  src={workoutEx.exercise.gifUrl}
                  alt={workoutEx.exercise.name}
                  className="w-full aspect-square object-cover bg-zinc-900"
                  onError={(e) => {
                    e.target.src = `https://placehold.co/400x400/0a0a0a/ccff00?text=${encodeURIComponent(workoutEx.exercise.name.substring(0, 20))}`;
                  }}
                />
              </div>

              <div className="md:col-span-2 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-black mb-2">{workoutEx.exercise.name}</h3>
                    <div className="flex flex-wrap gap-3 text-sm">
                      <span className="px-3 py-1 bg-[#ccff00] text-black font-bold">
                        {workoutEx.exercise.target}
                      </span>
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300">
                        {workoutEx.exercise.equipment}
                      </span>
                      <span className="px-3 py-1 bg-zinc-800 text-zinc-300">
                        {workoutEx.exercise.bodyPart}
                      </span>
                    </div>
                  </div>

                  <button
                    data-testid={`favorite-exercise-${index}-btn`}
                    onClick={() => handleFavoriteExercise(workoutEx.exercise)}
                    className="text-zinc-400 hover:text-[#ccff00] transition-colors duration-300"
                  >
                    <Heart className="w-6 h-6" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 p-4 bg-zinc-900 border border-zinc-800">
                  <div className="text-center">
                    <div className="text-2xl font-black text-[#ccff00] mono">{workoutEx.sets}</div>
                    <div className="text-xs text-zinc-500 uppercase mt-1">Sets</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-black text-[#ccff00] mono">{workoutEx.reps}</div>
                    <div className="text-xs text-zinc-500 uppercase mt-1">Reps</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-black text-[#ccff00] mono">{workoutEx.rest}</div>
                    <div className="text-xs text-zinc-500 uppercase mt-1">Rest</div>
                  </div>
                </div>

                {workoutEx.exercise.instructions?.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-bold text-zinc-400 uppercase text-sm">Instructions:</h4>
                    <ul className="space-y-1 text-sm text-zinc-300">
                      {workoutEx.exercise.instructions.slice(0, 3).map((instruction, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-[#ccff00] font-bold">{i + 1}.</span>
                          {instruction}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  data-testid={`swap-exercise-${index}-btn`}
                  onClick={() => handleSwapExercise(workoutEx.exercise.id)}
                  disabled={swapping === workoutEx.exercise.id}
                  className="secondary-btn text-sm py-2 px-4 flex items-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${swapping === workoutEx.exercise.id ? 'animate-spin' : ''}`} />
                  SWAP EXERCISE
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center">
          <motion.button
            data-testid="finish-workout-btn"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleFinishWorkout}
            className="primary-btn py-5 px-12 text-lg flex items-center gap-3 mx-auto"
          >
            <Star className="w-6 h-6" />
            FINISH & RATE WORKOUT
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default WorkoutGenerator;