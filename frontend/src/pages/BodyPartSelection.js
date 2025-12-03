import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Home, Check } from 'lucide-react';

const BodyPartSelection = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedBodyParts, setSelectedBodyParts] = useState(location.state?.bodyParts || []);

  // Muscle group images mapping
  const muscleImages = {
    'chest': 'https://customer-assets.emergentagent.com/job_muscle-mentor-120/artifacts/hivb96ca_chestworkoutselection.jpg.webp',
    'back': 'https://customer-assets.emergentagent.com/job_muscle-mentor-120/artifacts/hnha8td1_backworkoutselection.jpg',
    'shoulders': 'https://customer-assets.emergentagent.com/job_muscle-mentor-120/artifacts/alb73vjz_shoulderworkoutselection.jpg',
    'arms': 'https://customer-assets.emergentagent.com/job_muscle-mentor-120/artifacts/d24bcxla_armworkoutselection.jpg',
    'legs': 'https://customer-assets.emergentagent.com/job_muscle-mentor-120/artifacts/lwl2v37y_legworkoutselection.png',
    'core': 'https://customer-assets.emergentagent.com/job_muscle-mentor-120/artifacts/shxvuxba_coreworkoutselection.jpg',
    'cardio': 'https://customer-assets.emergentagent.com/job_muscle-mentor-120/artifacts/hwxsx4t1_cardioworkoutselection.jpg'
  };

  const bodyParts = [
    { id: 'chest', label: 'Chest' },
    { id: 'back', label: 'Back' },
    { id: 'shoulders', label: 'Shoulders' },
    { id: 'arms', label: 'Arms' },
    { id: 'legs', label: 'Legs' },
    { id: 'core', label: 'Core' },
    { id: 'cardio', label: 'Cardio' }
  ];

  const toggleBodyPart = (partId) => {
    setSelectedBodyParts(prev => {
      if (prev.includes(partId)) {
        return prev.filter(p => p !== partId);
      } else {
        return [...prev, partId];
      }
    });
  };

  const handleNext = () => {
    if (selectedBodyParts.length > 0) {
      navigate('/intensity', { state: { bodyParts: selectedBodyParts } });
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <button
            data-testid="home-btn"
            onClick={() => navigate('/body-part')}
            className="text-zinc-400 hover:text-[#ccff00] transition-colors duration-300"
          >
            <Home className="w-6 h-6" />
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-4 leading-tight">
            <span className="text-[#ccff00]">WHAT AREA</span> ARE WE
            <br />
            TARGETING FOR TODAY'S SESSION?
          </h1>
          <p className="text-zinc-400 text-lg">Select one or multiple muscle groups</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Selection Grid */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-2 gap-4">
              {bodyParts.map((part, index) => {
                const isSelected = selectedBodyParts.includes(part.id);
                
                return (
                  <motion.button
                    key={part.id}
                    data-testid={`body-part-btn-${part.id}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleBodyPart(part.id)}
                    className={`relative p-6 border-2 transition-all duration-300 font-bold uppercase tracking-wider text-lg ${
                      isSelected
                        ? 'bg-[#ccff00] border-[#ccff00] text-black neon-glow'
                        : 'bg-zinc-900 border-zinc-800 text-white hover:border-[#ccff00]'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-2 right-2"
                      >
                        <Check className="w-6 h-6" />
                      </motion.div>
                    )}
                    {part.label}
                  </motion.button>
                );
              })}
            </div>

            <motion.button
              data-testid="next-to-intensity-btn"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleNext}
              disabled={selectedBodyParts.length === 0}
              className="w-full mt-8 primary-btn py-4 flex items-center justify-center gap-3 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <span>CONTINUE</span>
              <ArrowRight className="w-5 h-5" />
            </motion.button>

            {selectedBodyParts.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center text-zinc-400 text-sm"
              >
                {selectedBodyParts.length} muscle group{selectedBodyParts.length > 1 ? 's' : ''} selected
              </motion.div>
            )}
          </motion.div>

          {/* Dynamic Image Display */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="relative"
          >
            <AnimatePresence mode="wait">
              {selectedBodyParts.length > 0 ? (
                <motion.div
                  key={selectedBodyParts.join('-')}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="grid gap-4"
                  style={{
                    gridTemplateColumns: selectedBodyParts.length === 1 ? '1fr' : 
                                       selectedBodyParts.length === 2 ? 'repeat(2, 1fr)' :
                                       selectedBodyParts.length <= 4 ? 'repeat(2, 1fr)' :
                                       'repeat(3, 1fr)'
                  }}
                >
                  {selectedBodyParts.map((partId, index) => (
                    <motion.div
                      key={partId}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="relative overflow-hidden border-2 border-[#ccff00] neon-glow"
                    >
                      <img
                        src={muscleImages[partId]}
                        alt={partId}
                        className="w-full h-64 object-cover grayscale hover:grayscale-0 transition-all duration-500"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-4">
                        <p className="text-[#ccff00] font-black text-xl uppercase text-center">
                          {bodyParts.find(p => p.id === partId)?.label}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center h-full min-h-[400px] border-2 border-dashed border-zinc-800"
                >
                  <div className="text-center text-zinc-600">
                    <p className="text-xl font-bold mb-2">Select muscle groups</p>
                    <p className="text-sm">Images will appear here</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default BodyPartSelection;