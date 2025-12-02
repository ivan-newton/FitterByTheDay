import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Home } from 'lucide-react';
import MuscleDiagram from '../components/MuscleDiagram';

const BodyPartSelection = () => {
  const navigate = useNavigate();
  const [selectedBodyPart, setSelectedBodyPart] = useState(null);

  const handleNext = () => {
    if (selectedBodyPart) {
      navigate('/intensity', { state: { bodyPart: selectedBodyPart } });
    }
  };

  const bodyParts = [
    'chest', 'back', 'shoulders', 'upper arms', 
    'upper legs', 'waist', 'cardio'
  ];

  return (
    <div className="min-h-screen bg-[#050505] px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <button
            data-testid="home-btn"
            onClick={() => navigate('/body-part')}
            className="text-zinc-400 hover:text-[#ccff00] transition-colors duration-300"
          >
            <Home className="w-6 h-6" />
          </button>
          
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl font-black text-center flex-1"
          >
            SELECT YOUR
            <span className="block text-[#ccff00] mt-2">TARGET ZONE</span>
          </motion.h1>
          
          <div className="w-6" />
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex justify-center"
          >
            <MuscleDiagram selected={selectedBodyPart} onSelect={setSelectedBodyPart} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-4"
          >
            <h3 className="text-xl font-bold text-zinc-400 mb-6 uppercase tracking-wider">
              Or Select From List:
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              {bodyParts.map((part) => (
                <motion.button
                  key={part}
                  data-testid={`body-part-btn-${part}`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedBodyPart(part)}
                  className={`p-6 border-2 transition-all duration-300 font-bold uppercase tracking-wider ${
                    selectedBodyPart === part
                      ? 'bg-[#ccff00] border-[#ccff00] text-black neon-glow'
                      : 'bg-zinc-900 border-zinc-800 text-white hover:border-[#ccff00]'
                  }`}
                >
                  {part.replace(' ', '\n')}
                </motion.button>
              ))}
            </div>

            <motion.button
              data-testid="next-to-intensity-btn"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleNext}
              disabled={!selectedBodyPart}
              className="w-full mt-8 primary-btn py-4 flex items-center justify-center gap-3 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <span>NEXT: INTENSITY</span>
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default BodyPartSelection;