import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, Zap, TrendingUp, Flame } from 'lucide-react';

const IntensitySelection = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const bodyParts = location.state?.bodyParts || [];

  const [intensity, setIntensity] = useState(null);
  const [duration, setDuration] = useState(45);

  if (!bodyParts || bodyParts.length === 0) {
    navigate('/body-part');
    return null;
  }

  const intensities = [
    {
      id: 'light',
      label: 'LIGHT',
      icon: Zap,
      sets: '2-3 Sets',
      reps: '12-15 Reps',
      rest: '60s Rest',
      description: 'Endurance & Stamina',
      color: '#0ea5e9',
      bgImage: 'https://customer-assets.emergentagent.com/job_muscle-mentor-120/artifacts/8ionxnw1_lightworkout.jpg'
    },
    {
      id: 'medium',
      label: 'MEDIUM',
      icon: TrendingUp,
      sets: '3-4 Sets',
      reps: '8-12 Reps',
      rest: '90s Rest',
      description: 'Muscle Building',
      color: '#ccff00',
      bgImage: 'https://customer-assets.emergentagent.com/job_muscle-mentor-120/artifacts/638zfrb5_moderateworkout.jpg'
    },
    {
      id: 'high',
      label: 'HIGH',
      icon: Flame,
      sets: '4-5 Sets',
      reps: '6-10 Reps',
      rest: '120s Rest',
      description: 'Strength & Power',
      color: '#ff0099',
      bgImage: 'https://customer-assets.emergentagent.com/job_muscle-mentor-120/artifacts/u1swkz35_itenseworkout.jpg'
    }
  ];

  const handleNext = () => {
    if (intensity) {
      navigate('/workout', {
        state: {
          bodyParts,
          intensity,
          duration
        }
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-12">
          <button
            data-testid="back-to-body-part-btn"
            onClick={() => navigate('/body-part', { state: { bodyParts } })}
            className="text-zinc-400 hover:text-[#ccff00] transition-colors duration-300 flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">BACK</span>
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-black mb-4">
            SELECT YOUR
            <span className="block text-[#ccff00] mt-2">INTENSITY</span>
          </h1>
          <p className="text-xl text-zinc-400">Training: <span className="text-white font-bold uppercase">{bodyParts.join(', ')}</span></p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {intensities.map((level, index) => {
            const Icon = level.icon;
            const isSelected = intensity === level.id;
            
            return (
              <motion.div
                key={level.id}
                data-testid={`intensity-${level.id}-card`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                onClick={() => setIntensity(level.id)}
                className="intensity-card relative overflow-hidden cursor-pointer"
                style={{
                  backgroundImage: `url(${level.bgImage})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              >
                <div className={`absolute inset-0 transition-all duration-300 ${
                  isSelected ? 'bg-black/40' : 'bg-black/70 hover:bg-black/50'
                }`} />
                
                <div className="relative z-10 text-center">
                  <Icon
                    className="w-16 h-16 mx-auto mb-4"
                    style={{ color: isSelected ? level.color : '#52525b' }}
                  />
                  <h3 className="text-2xl font-black mb-2">{level.label}</h3>
                  <p className="text-sm text-zinc-400 mb-6">{level.description}</p>
                  
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-400">Sets:</span>
                      <span className="font-bold mono">{level.sets}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-400">Reps:</span>
                      <span className="font-bold mono">{level.reps}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-400">Rest:</span>
                      <span className="font-bold mono">{level.rest}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="max-w-2xl mx-auto"
        >
          <div className="glass p-8 mb-8">
            <label className="block text-lg font-bold mb-4 uppercase tracking-wider">
              WORKOUT DURATION: <span className="text-[#ccff00] mono">{duration} MIN</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[30, 45, 60, 120].map((min) => (
                <button
                  key={min}
                  data-testid={`duration-${min}-btn`}
                  onClick={() => setDuration(min)}
                  className={`py-3 border-2 font-bold transition-all duration-300 ${
                    duration === min
                      ? 'bg-[#ccff00] border-[#ccff00] text-black'
                      : 'bg-transparent border-zinc-800 text-white hover:border-[#ccff00]'
                  }`}
                >
                  {min} MIN
                </button>
              ))}
            </div>
          </div>

          <motion.button
            data-testid="generate-workout-btn"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleNext}
            disabled={!intensity}
            className="w-full primary-btn py-5 flex items-center justify-center gap-3 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <span>GENERATE WORKOUT</span>
            <ArrowRight className="w-6 h-6" />
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default IntensitySelection;