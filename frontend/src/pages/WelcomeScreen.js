import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Dumbbell, Zap } from 'lucide-react';

const WelcomeScreen = () => {
  const navigate = useNavigate();

  return (
    <div className="welcome-screen relative">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 text-center px-6 max-w-5xl"
      >
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mb-8 flex justify-center"
        >
          <div className="relative">
            <Dumbbell className="w-24 h-24 text-[#ccff00]" strokeWidth={1.5} />
            <Zap className="w-12 h-12 text-[#ccff00] absolute -top-2 -right-2 animate-pulse" />
          </div>
        </motion.div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black mb-6 leading-tight">
          WHAT ARE WE
          <br />
          <span className="text-[#ccff00]">TRAINING</span> TODAY?
        </h1>

        <p className="text-xl sm:text-2xl text-zinc-400 mb-12 font-medium">
          AI-Powered Workout Generator
          <span className="block mt-2 text-base text-zinc-500">Select. Customize. Dominate.</span>
        </p>

        <motion.button
          data-testid="get-started-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/auth')}
          className="primary-btn skew-btn neon-glow-strong"
        >
          <span>GET STARTED</span>
        </motion.button>

        <div className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
          {[
            { label: '1300+', sub: 'Exercises' },
            { label: 'AI', sub: 'Powered' },
            { label: '∞', sub: 'Variations' }
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl font-black text-[#ccff00] mono">{stat.label}</div>
              <div className="text-sm text-zinc-500 uppercase tracking-wider mt-2">{stat.sub}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#050505] to-transparent z-0" />
    </div>
  );
};

export default WelcomeScreen;