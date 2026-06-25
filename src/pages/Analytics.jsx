import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, Activity, Globe, Zap, Loader2 } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-space-dark/90 backdrop-blur-xl border border-white/10 p-3 rounded-lg shadow-xl">
        <p className="text-gray-400 text-xs mb-1">{label}</p>
        <p className="text-neon-blue font-bold text-sm">{`${payload[0].value} Images`}</p>
      </div>
    );
  }
  return null;
};

const Analytics = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const { api } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/images');
        setImages(res.data);
      } catch (err) {
        console.error('Failed to fetch analytics data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalProcessed = images.filter((img) => img.status === 'completed').length;
  const totalFailed = images.filter((img) => img.status === 'failed').length;
  const processingCount = images.filter((img) => img.status === 'processing').length;

  const avgCoverage = images.length
    ? (images.reduce((sum, img) => sum + (img.cloudCoverage || 0), 0) / images.length).toFixed(1)
    : 0;

  const regionCount = new Set(images.filter((img) => img.coordinates?.lat).map((img) =>
    `${img.coordinates.lat.toFixed(0)},${img.coordinates.lng.toFixed(0)}`
  )).size;

  const monthlyData = Array.from({ length: 7 }, (_, i) => {
    const month = new Date();
    month.setMonth(month.getMonth() - 6 + i);
    const monthName = month.toLocaleString('en-US', { month: 'short' });
    const count = images.filter((img) => {
      const d = new Date(img.createdAt);
      return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear();
    }).length;
    return { name: monthName, images: count };
  });

  const regionalData = [
    { name: 'N. America', cleared: images.filter((img) => img.coordinates?.lat > 25 && img.coordinates?.lat < 50).length },
    { name: 'Europe', cleared: images.filter((img) => img.coordinates?.lat > 35 && img.coordinates?.lat < 60).length },
    { name: 'Asia', cleared: images.filter((img) => img.coordinates?.lat > 0 && img.coordinates?.lat < 45).length },
    { name: 'Africa', cleared: images.filter((img) => img.coordinates?.lat > -35 && img.coordinates?.lat < 35).length },
    { name: 'S. America', cleared: images.filter((img) => img.coordinates?.lat > -60 && img.coordinates?.lat < 0).length },
  ];

  return (
    <div className="min-h-screen space-bg p-6 md:p-12 pt-24">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white">System Analytics</h1>
            <p className="text-gray-400 mt-1">Real-time insights into AstraClear AI performance.</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: TrendingUp, label: 'Total Processed', value: loading ? '...' : totalProcessed, change: `${((totalProcessed / (images.length || 1)) * 100).toFixed(0)}%`, color: 'text-neon-blue', bg: 'bg-neon-blue/10' },
            { icon: Activity, label: 'Avg. Accuracy', value: loading ? '...' : `${avgCoverage}%`, change: `${processingCount} processing`, color: 'text-neon-purple', bg: 'bg-neon-purple/10' },
            { icon: Globe, label: 'Regions Detected', value: loading ? '...' : regionCount, change: `${images.length} total`, color: 'text-green-400', bg: 'bg-green-500/10' },
            { icon: Zap, label: 'Failed', value: loading ? '...' : totalFailed, change: `${totalFailed > 0 ? 'Needs attention' : 'None'}`, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
          ].map((stat, i) => (
            <GlassCard key={i} className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={stat.color} size={24} />
              </div>
              <div>
                <p className="text-gray-400 text-sm">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <span className="text-green-400 text-xs font-medium">{stat.change}</span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-gray-500">
            <Loader2 size={32} className="animate-spin mr-3" /> Loading analytics...
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <GlassCard hover={false}>
                <h3 className="text-lg font-semibold text-white mb-6">Processing Volume Over Time</h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorImages" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="images" stroke="#00f0ff" strokeWidth={2} fillOpacity={1} fill="url(#colorImages)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>
            </div>

            <div>
              <GlassCard hover={false} className="h-full">
                <h3 className="text-lg font-semibold text-white mb-6">Regional Analysis</h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={regionalData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                      <XAxis type="number" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis dataKey="name" type="category" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} width={70} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="cleared" fill="#b026ff" radius={[0, 4, 4, 0]} barSize={15} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
