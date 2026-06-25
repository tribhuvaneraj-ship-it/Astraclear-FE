import { motion } from 'framer-motion';

const GlassCard = ({ children, className = "", hover = true }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={hover ? { y: -5, boxShadow: "0 0 30px rgba(0, 240, 255, 0.2)" } : {}}
      className={`relative backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 shadow-2xl ${className}`}
    >
      {/* Gradient border top effect */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon-blue to-transparent opacity-50"></div>
      {children}
    </motion.div>
  );
};

export default GlassCard;