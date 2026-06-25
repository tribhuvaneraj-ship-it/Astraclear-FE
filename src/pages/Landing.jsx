import { motion } from 'framer-motion';
import { Rocket, Shield, CloudLightning } from 'lucide-react';
import GlassCard from '../components/GlassCard';

const Landing = () => {
  return (
    <div className="min-h-screen space-bg relative">
      {/* Animated Background Orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-neon-purple/20 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-neon-blue/20 rounded-full blur-[150px] animate-pulse" style={{ animationDuration: '3s' }}></div>

      {/* Navbar */}
      <nav className="relative z-10 flex justify-between items-center p-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-neon-blue to-neon-purple flex items-center justify-center font-bold text-xl">A</div>
          <span className="text-xl font-bold tracking-tight">AstraClear <span className="text-neon-blue">AI</span></span>
        </div>
        <div className="hidden md:flex gap-8 text-sm text-gray-400">
          <a href="#features" className="hover:text-white transition">Features</a>
          <a href="#analytics" className="hover:text-white transition">Analytics</a>
          <a href="/login" className="px-5 py-2 rounded-full bg-white/10 border border-white/10 hover:bg-neon-blue/20 hover:border-neon-blue/50 transition-all duration-300">Sign In</a>
          <a href="/register" className="px-5 py-2 rounded-full bg-gradient-to-r from-neon-blue to-neon-purple text-black font-semibold hover:opacity-90 transition">Get Started</a>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto pt-20 pb-32 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-neon-purple/30 bg-neon-purple/10 text-neon-purple text-sm mb-8">
            <Rocket size={14} /> Next-Gen Satellite Imagery
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight leading-none mb-6">
            Remove Clouds.<br/>
            <span className="bg-gradient-to-r from-neon-blue via-cyan-300 to-neon-purple bg-clip-text text-transparent">
              Reveal Earth.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Harnessing Generative AI to reconstruct hidden land surfaces. Get analysis-ready satellite imagery for environmental monitoring and disaster management.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/register" className="group relative px-8 py-4 bg-black rounded-full text-white font-semibold overflow-hidden">
              <span className="absolute inset-0 bg-gradient-to-r from-neon-blue to-neon-purple opacity-90 group-hover:opacity-100 transition-opacity"></span>
              <span className="relative z-10 flex items-center justify-center gap-2">
                <CloudLightning size={20} /> Start Processing
              </span>
            </a>
            <a href="#demo" className="px-8 py-4 rounded-full border border-white/20 hover:border-white/40 hover:bg-white/5 transition-all duration-300 font-semibold">
              Watch Demo
            </a>
          </div>
        </motion.div>

        {/* 3D-inspired Satellite Dashboard Mockup */}
        <motion.div 
          initial={{ opacity: 0, y: 100, rotateX: 15 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="mt-20 perspective-[1000px]"
        >
          <div className="relative bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl glow-blue transform transition-transform hover:scale-[1.02]">
            <div className="bg-space-dark rounded-xl border border-white/5 h-[400px] md:h-[500px] flex items-center justify-center overflow-hidden relative">
              {/* Simulated Map Grid */}
              <div className="absolute inset-0 opacity-20" style={{backgroundImage: 'linear-gradient(rgba(0,240,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.3) 1px, transparent 1px)', backgroundSize: '40px 40px'}}></div>
              <div className="text-center z-10">
                <div className="w-24 h-24 mx-auto mb-4 rounded-full border-2 border-neon-blue flex items-center justify-center animate-ping" style={{animationDuration: '2s'}}>
                  <div className="w-16 h-16 rounded-full bg-neon-blue/20 border border-neon-blue flex items-center justify-center">
                    <Shield className="text-neon-blue" size={32} />
                  </div>
                </div>
                <p className="text-gray-400 text-sm">Live AI Processing Engine Active</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-24 text-left">
          {[
            { title: "Deep Cloud Removal", desc: "Advanced GANs detect and seamlessly erase cloud cover, reconstructing terrain with 95% accuracy." },
            { title: "Shadow Reconstruction", desc: "Our models don't just remove shadows; they mathematically infer the true spectral signatures beneath." },
            { title: "Real-time Mapping", desc: "Integrate cleared imagery directly into interactive Leaflet maps for immediate spatial analysis." }
          ].map((feature, i) => (
            <GlassCard key={i}>
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{feature.desc}</p>
            </GlassCard>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Landing;