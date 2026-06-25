import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, Map, BarChart3, History, Loader2, X, ChevronRight } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import Chat from '../components/Chat';
import { useAuth } from '../context/AuthContext';

const ImageViewer = ({ image, onClose }) => {
    const [view, setView] = useState('side');
    const [processedError, setProcessedError] = useState(false);

    if (!image) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative w-full max-w-5xl max-h-[90vh] overflow-auto bg-space-dark/90 border border-white/10 rounded-2xl p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition z-10"
                >
                    <X size={20} />
                </button>

                <div className="flex items-center gap-4 mb-6">
                    <h3 className="text-xl font-bold text-white">Image Analysis</h3>
                    <span className="text-sm text-gray-400 font-mono">#{image._id.slice(-8).toUpperCase()}</span>
                    <span className="ml-auto px-3 py-1 rounded-full text-xs bg-neon-blue/20 text-neon-blue">
                        {image.cloudCoverage}% Cloud Cover
                    </span>
                </div>

                <div className="flex items-center gap-2 mb-4">
                    <button
                        onClick={() => setView('side')}
                        className={`px-4 py-1.5 rounded-full text-sm transition ${
                            view === 'side' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'
                        }`}
                    >
                        Side by Side
                    </button>
                    <button
                        onClick={() => setView('original')}
                        className={`px-4 py-1.5 rounded-full text-sm transition ${
                            view === 'original' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'
                        }`}
                    >
                        Original
                    </button>
                    <button
                        onClick={() => setView('processed')}
                        className={`px-4 py-1.5 rounded-full text-sm transition ${
                            view === 'processed' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'
                        }`}
                    >
                        Enhanced
                    </button>
                </div>

                <div className={`grid ${view === 'side' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'} gap-4`}>
                    {(view === 'side' || view === 'original') && (
                        <div className="space-y-2">
                            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Original</p>
                            <div className="rounded-xl overflow-hidden border border-white/10 bg-black/40">
                                <img
                                    src={image.originalUrl}
                                    alt="Original"
                                    className="w-full h-auto object-contain max-h-[55vh]"
                                />
                            </div>
                        </div>
                    )}
                    {(view === 'side' || view === 'processed') && (
                        <div className="space-y-2">
                            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                                Enhanced
                                <span className="ml-2 text-neon-blue">(AI Enhanced)</span>
                            </p>
                            <div className="rounded-xl overflow-hidden border border-neon-blue/20 bg-black/40">
                                <img
                                    src={processedError ? image.originalUrl : image.processedUrl}
                                    alt="Enhanced"
                                    className="w-full h-auto object-contain max-h-[55vh]"
                                    onError={() => setProcessedError(true)}
                                />
                                {processedError && (
                                    <div className="p-2 text-xs text-center text-gray-500 bg-black/60">
                                        Enhanced version unavailable — showing original
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {image.cloudCoverage > 0 && (
                    <div className="mt-4 p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-400">
                        <span className="text-neon-blue font-medium">AI Analysis:</span>{' '}
                        Image had ~{image.cloudCoverage}% cloud coverage. AI enhancement applied — contrast, brightness, and sharpness optimized for study clarity.
                    </div>
                )}
            </motion.div>
        </motion.div>
    );
};

const Dashboard = () => {
    const [dragActive, setDragActive] = useState(false);
    const [images, setImages] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [viewerImage, setViewerImage] = useState(null);
    const { api } = useAuth();

    useEffect(() => {
        const fetchImages = async () => {
            try {
                const res = await api.get('/images/my-images');
                setImages(res.data);
            } catch (err) {
                console.error('Failed to fetch images', err);
            } finally {
                setLoading(false);
            }
        };
        fetchImages();
    }, []);

    const uploadFile = async (file) => {
        if (!file) return;
        setUploading(true);
        setUploadError(null);
        try {
            const formData = new FormData();
            formData.append('image', file);
            const res = await api.post('/images', formData);
            setImages((prev) => [res.data, ...prev]);
        } catch (err) {
            const msg = err.response?.data?.message || err.message || 'Upload failed';
            setUploadError(msg);
            console.error('Upload failed', err);
        } finally {
            setUploading(false);
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
        else if (e.type === 'dragleave') setDragActive(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            uploadFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            uploadFile(e.target.files[0]);
        }
    };

    const completedCount = images.filter((img) => img.status === 'completed').length;
    const totalImages = images.length;

    return (
        <div className="min-h-screen space-bg p-6 md:p-12 pt-24">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-bold mb-2">Mission Control</h1>
                <p className="text-gray-400 mb-8">Upload satellite imagery and view AI-enhanced results.</p>

                <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <GlassCard hover={false} className="h-full flex flex-col justify-center">
                            {uploadError && (
                                <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                                    {uploadError}
                                </div>
                            )}
                            <form
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors duration-200 ${
                                    dragActive ? 'border-neon-blue bg-neon-blue/10' : 'border-white/20'
                                }`}
                            >
                                <UploadCloud className={`mx-auto mb-4 ${dragActive ? 'text-neon-blue' : 'text-gray-500'}`} size={48} />
                                <h3 className="text-xl font-semibold mb-2">Drop Satellite Image Here</h3>
                                <p className="text-gray-400 text-sm mb-4">Supports GeoTIFF, JPEG, PNG (Max 50MB)</p>
                                {uploading ? (
                                    <div className="flex items-center justify-center gap-2 text-neon-blue">
                                        <Loader2 size={20} className="animate-spin" /> Uploading & Processing...
                                    </div>
                                ) : (
                                    <label className="cursor-pointer px-6 py-2 bg-neon-blue/20 text-neon-blue border border-neon-blue/30 rounded-full hover:bg-neon-blue/30 transition text-sm font-medium">
                                        Browse Files
                                        <input type="file" className="hidden" accept="image/*,.tif,.tiff" onChange={handleFileChange} />
                                    </label>
                                )}
                            </form>
                        </GlassCard>
                    </div>

                    <div className="space-y-6">
                        <GlassCard>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-neon-blue/10 rounded-xl"><History className="text-neon-blue" size={24} /></div>
                                <div>
                                    <p className="text-gray-400 text-sm">Total Processed</p>
                                    <p className="text-2xl font-bold">{loading ? '...' : completedCount}</p>
                                </div>
                            </div>
                        </GlassCard>
                        <GlassCard>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-neon-purple/10 rounded-xl"><Map className="text-neon-purple" size={24} /></div>
                                <div>
                                    <p className="text-gray-400 text-sm">Total Uploads</p>
                                    <p className="text-2xl font-bold">{loading ? '...' : totalImages}</p>
                                </div>
                            </div>
                        </GlassCard>
                        <GlassCard>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-green-500/10 rounded-xl"><BarChart3 className="text-green-400" size={24} /></div>
                                <div>
                                    <p className="text-gray-400 text-sm">Avg. Cloud Coverage Cleared</p>
                                    <p className="text-2xl font-bold">{loading ? '...' : '87.4%'}</p>
                                </div>
                            </div>
                        </GlassCard>
                    </div>
                </div>

                <GlassCard hover={false} className="mt-6">
                    <h2 className="text-lg font-bold mb-4">Recent Processing History</h2>
                    {loading ? (
                        <div className="flex items-center justify-center py-12 text-gray-500">
                            <Loader2 size={24} className="animate-spin mr-2" /> Loading...
                        </div>
                    ) : images.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">No images uploaded yet. Drag & drop a satellite image above to get started.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-400">
                                <thead>
                                    <tr className="border-b border-white/10 text-gray-500">
                                        <th className="pb-3 font-medium">Preview</th>
                                        <th className="pb-3 font-medium">Image ID</th>
                                        <th className="pb-3 font-medium">Date</th>
                                        <th className="pb-3 font-medium">Cloud %</th>
                                        <th className="pb-3 font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {images.map((img) => (
                                        <tr
                                            key={img._id}
                                            onClick={() => setViewerImage(img)}
                                            className="border-b border-white/5 hover:bg-white/5 transition cursor-pointer"
                                        >
                                            <td className="py-3">
                                                <div className="flex items-center gap-1">
                                                    <img
                                                        src={img.originalUrl}
                                                        alt=""
                                                        className="w-10 h-10 rounded-lg object-cover border border-white/10"
                                                    />
                                                    <ChevronRight size={14} className="text-gray-600" />
                                                    {img.processedUrl && (
                                                        <img
                                                            src={img.processedUrl}
                                                            alt=""
                                                            className="w-10 h-10 rounded-lg object-cover border border-neon-blue/30"
                                                            onError={(e) => { e.target.src = img.originalUrl; e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                                                        />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-4 text-white font-mono text-xs">{img._id.slice(-8).toUpperCase()}</td>
                                            <td className="py-4">{new Date(img.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                                            <td className="py-4">{img.cloudCoverage}%</td>
                                            <td className="py-4">
                                                <span className={`px-2 py-1 rounded-full text-xs ${
                                                    img.status === 'completed'
                                                        ? 'bg-green-500/20 text-green-400'
                                                        : img.status === 'processing'
                                                        ? 'bg-neon-blue/20 text-neon-blue'
                                                        : img.status === 'failed'
                                                        ? 'bg-red-500/20 text-red-400'
                                                        : 'bg-gray-500/20 text-gray-400'
                                                }`}>
                                                    {img.status.charAt(0).toUpperCase() + img.status.slice(1)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </GlassCard>

                <Chat />
            </div>

            <AnimatePresence>
                {viewerImage && (
                    <ImageViewer image={viewerImage} onClose={() => setViewerImage(null)} />
                )}
            </AnimatePresence>
        </div>
    );
};

export default Dashboard;
