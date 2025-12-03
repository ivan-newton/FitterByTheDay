import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Dumbbell, LogIn } from 'lucide-react';

const WelcomeScreen = () => {
  const navigate = useNavigate();

  return (
    <div className="welcome-screen relative min-h-screen">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-100"
        style={{
          backgroundImage: 'url(https://customer-assets.emergentagent.com/job_muscle-mentor-120/artifacts/kjbweavq_homepage.jpeg)',
          filter: 'grayscale(20%) brightness(0.7)'
        }}
      />
      
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/70 via-[#050505]/80 to-[#050505]" />

      {/* Login button - top right */}
      <div className="absolute top-6 right-6 z-20">
        <motion.button
          data-testid="top-login-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/auth')}
          className="px-6 py-2 bg-[#ccff00] text-black font-bold uppercase tracking-wider transition-all duration-300 hover:shadow-[0_0_20px_rgba(204,255,0,0.6)] flex items-center gap-2"
        >
          <LogIn className="w-4 h-4" />
          Login
        </motion.button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 text-center px-6 max-w-6xl mx-auto flex flex-col items-center justify-center min-h-screen"
      >
        {/* App Name */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black mb-2 leading-tight" style={{ fontFamily: "'Unbounded', sans-serif" }}>
            FITTER BY
            <br />
            <span className="text-[#ccff00]">THE DAY</span>
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <Dumbbell className="w-16 h-16 text-[#ccff00] mx-auto" strokeWidth={1.5} />
        </motion.div>

        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-8 leading-tight">
          NEW DAY,
          <br />
          <span className="text-[#ccff00]">NEW WORKOUT</span>
        </h2>

        <p className="text-lg sm:text-xl text-zinc-300 mb-12 max-w-3xl leading-relaxed font-medium">
          Experience dynamic, personalized workouts that help you discover new exercises, 
          stay challenged, and enjoy your time in the gym. Powered by intelligent AI training.
        </p>

        <motion.button
          data-testid="get-started-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/auth')}
          className="primary-btn skew-btn neon-glow-strong text-xl px-16 py-6"
        >
          <span>GET STARTED</span>
        </motion.button>

        <div className="mt-20 grid grid-cols-2 gap-12 max-w-xl mx-auto">
          {[
            { label: '1300+', sub: 'Exercises' },
            { label: '∞', sub: 'Variations' }
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="text-center"
            >
              <div className="text-4xl font-black text-[#ccff00] mono">{stat.label}</div>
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