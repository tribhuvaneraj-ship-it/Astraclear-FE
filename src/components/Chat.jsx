import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ImagePlus, Loader2, MessageSquare, X, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SOCKET_URL = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace('/api', '')
    : 'http://localhost:5000';

const Chat = () => {
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [sending, setSending] = useState(false);
    const [loading, setLoading] = useState(true);
    const [collapsed, setCollapsed] = useState(false);
    const [unread, setUnread] = useState(0);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const { api, user, token } = useAuth();

    useEffect(() => {
        if (!token) return;

        const socket = io(SOCKET_URL, {
            auth: { token },
        });

        socket.on('new_message', (msg) => {
            setMessages((prev) => {
                const exists = prev.some((m) => m._id === msg._id);
                if (exists) return prev;
                return [...prev, msg];
            });
            if (collapsed) setUnread((u) => u + 1);
        });

        return () => socket.disconnect();
    }, [token]);

    useEffect(() => {
        if (!collapsed) setUnread(0);
    }, [collapsed]);

    useEffect(() => {
        const fetch = async () => {
            try {
                const res = await api.get('/messages');
                setMessages(res.data);
            } catch (err) {
                console.error('Failed to load messages', err);
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleFileSelect = (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        setFile(f);
        const reader = new FileReader();
        reader.onload = () => setPreview(reader.result);
        reader.readAsDataURL(f);
    };

    const clearAttachment = () => {
        setFile(null);
        setPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSend = async () => {
        if (!text.trim() && !file) return;
        setSending(true);
        try {
            const formData = new FormData();
            if (text.trim()) formData.append('text', text.trim());
            if (file) formData.append('chatImage', file);
            const res = await api.post('/messages', formData);
            setMessages((prev) => [...prev, res.data]);
            setText('');
            clearAttachment();
        } catch (err) {
            console.error('Send failed', err);
        } finally {
            setSending(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const formatTime = (ts) => {
        const d = new Date(ts);
        return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (ts) => {
        const d = new Date(ts);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        if (d.toDateString() === today.toDateString()) return 'Today';
        if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const shouldShowDate = (msg, idx) => {
        if (idx === 0) return true;
        const prev = messages[idx - 1];
        return new Date(msg.createdAt).toDateString() !== new Date(prev.createdAt).toDateString();
    };

    return (
        <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="flex items-center gap-2 text-lg font-bold text-white hover:text-neon-blue transition"
                >
                    <MessageSquare size={20} />
                    Discussion
                    {unread > 0 && (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-neon-blue/20 text-neon-blue">
                            {unread} new
                        </span>
                    )}
                </button>
            </div>

            <AnimatePresence initial={false}>
                {!collapsed && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                            <div className="h-80 overflow-y-auto p-4 space-y-3 scrollbar-thin">
                                {loading ? (
                                    <div className="flex items-center justify-center h-full text-gray-500">
                                        <Loader2 size={20} className="animate-spin mr-2" /> Loading messages...
                                    </div>
                                ) : messages.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full text-gray-500 text-sm">
                                        <MessageSquare size={32} className="mb-2 opacity-40" />
                                        No messages yet. Start the discussion!
                                    </div>
                                ) : (
                                    messages.map((msg, idx) => (
                                        <div key={msg._id}>
                                            {shouldShowDate(msg, idx) && (
                                                <div className="flex items-center gap-2 py-2">
                                                    <div className="flex-1 h-px bg-white/10" />
                                                    <span className="text-xs text-gray-500 font-medium">{formatDate(msg.createdAt)}</span>
                                                    <div className="flex-1 h-px bg-white/10" />
                                                </div>
                                            )}
                                            <div className={`flex ${msg.user?._id === user?._id || msg.user === user?._id ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`max-w-[75%] ${msg.user?._id === user?._id || msg.user === user?._id ? 'order-1' : 'order-1'}`}>
                                                    <div className={`flex items-center gap-2 mb-1 ${msg.user?._id === user?._id || msg.user === user?._id ? 'justify-end' : 'justify-start'}`}>
                                                        <span className={`text-xs font-medium ${msg.user?._id === user?._id || msg.user === user?._id ? 'text-neon-blue' : 'text-neon-purple'}`}>
                                                            {msg.user?._id === user?._id || msg.user === user?._id ? 'You' : msg.username}
                                                        </span>
                                                        <span className="text-[10px] text-gray-500">{formatTime(msg.createdAt)}</span>
                                                    </div>
                                                    <div className={`rounded-2xl px-4 py-2 ${
                                                        msg.user?._id === user?._id || msg.user === user?._id
                                                            ? 'bg-neon-blue/20 border border-neon-blue/30 rounded-tr-md'
                                                            : 'bg-white/10 border border-white/10 rounded-tl-md'
                                                    }`}>
                                                        {msg.text && (
                                                            <p className="text-sm text-white whitespace-pre-wrap break-words">{msg.text}</p>
                                                        )}
                                                        {msg.imageUrl && (
                                                            <img
                                                                src={msg.imageUrl}
                                                                alt="Shared image"
                                                                className={`max-w-full rounded-lg ${msg.text ? 'mt-2' : ''} max-h-48 object-cover`}
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="border-t border-white/10 p-3">
                                {preview && (
                                    <div className="flex items-center gap-2 mb-2 p-2 bg-white/5 rounded-lg">
                                        <img src={preview} alt="" className="h-10 w-10 rounded object-cover" />
                                        <span className="text-xs text-gray-400 flex-1 truncate">{file?.name}</span>
                                        <button onClick={clearAttachment} className="text-gray-500 hover:text-white transition">
                                            <X size={14} />
                                        </button>
                                    </div>
                                )}
                                <div className="flex items-end gap-2">
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition"
                                        disabled={sending}
                                    >
                                        <ImagePlus size={20} />
                                    </button>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleFileSelect}
                                    />
                                    <div className="flex-1 relative">
                                        <textarea
                                            value={text}
                                            onChange={(e) => setText(e.target.value)}
                                            onKeyDown={handleKeyDown}
                                            placeholder="Type a message..."
                                            rows={1}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-neon-blue/50 resize-none scrollbar-thin"
                                            disabled={sending}
                                        />
                                    </div>
                                    <button
                                        onClick={handleSend}
                                        disabled={(!text.trim() && !file) || sending}
                                        className="p-2.5 rounded-xl bg-neon-blue/20 border border-neon-blue/30 text-neon-blue hover:bg-neon-blue/30 transition disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                        {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Chat;
