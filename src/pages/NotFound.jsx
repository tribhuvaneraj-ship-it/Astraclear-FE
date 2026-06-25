import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Satellite } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen space-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-10 left-10 w-64 h-64 bg-neon-purple/20 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-neon-blue/20 rounded-full blur-[150px] animate-pulse" style={{ animationDuration: '4s' }}></div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center relative z-10"
      >
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-tr from-neon-blue to-neon-purple flex items-center justify-center">
          <Satellite size={40} className="text-white" />
        </div>
        <h1 className="text-8xl font-extrabold text-white mb-4">404</h1>
        <h2 className="text-2xl font-bold text-white mb-2">Lost in Space</h2>
        <p className="text-gray-400 mb-8 max-w-md">
          The satellite signal you're looking for has drifted out of range. Let's bring you back to mission control.
        </p>
        <Link
          to="/"
          className="inline-flex px-8 py-3 rounded-full bg-gradient-to-r from-neon-blue to-neon-purple text-black font-semibold hover:opacity-90 transition"
        >
          Return to Earth
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFound;
