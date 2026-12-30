import { useEffect, useRef, useState } from 'react';
import { Loader2, Paperclip, Reply, Send, Users, X } from 'lucide-react';
import { APP_CHAT_CHANNELS, appChatService, type AppChatMessage } from '../../services/appChatService';
import { uploadToCloudinary } from '../../utils/cloudinary';

interface Props {
    userId: string;
    userName: string;
    userTag: string;
    batchName?: string;
    batchId?: string;
}

const formatTime = (date: Date) => {
    const isToday = date.toDateString() === new Date().toDateString();
    return date.toLocaleString('en-IN', isToday
        ? { hour: 'numeric', minute: '2-digit' }
        : { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
};

/** Chat shared by the website and the mobile app. */
export default function AppCommunityChat({ userId, userName, userTag, batchName, batchId }: Props) {
    const [channel, setChannel] = useState<string>(APP_CHAT_CHANNELS[0].id);
    /** null while loading */
    const [messages, setMessages] = useState<AppChatMessage[] | null>(null);
    const [text, setText] = useState('');
    const [replyTo, setReplyTo] = useState<AppChatMessage | null>(null);
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState('');
    const [attachment, setAttachment] = useState<{ type: 'image' | 'pdf'; url: string; name: string } | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [showMembers, setShowMembers] = useState(false);
    const [batchMembers, setBatchMembers] = useState<{ id: string; name: string }[]>([]);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMessages(null);
        setReplyTo(null);
        setError('');
        return appChatService.subscribe(channel, setMessages, err => {
            console.error('Error loading the shared chat:', err);
            setMessages([]);
            setError('Could not load messages. Please refresh the page.');
        }, batchId);
    }, [channel, batchId]);

    useEffect(() => {
        let cancelled = false;
        if (!batchId) { setBatchMembers([]); return; }
        appChatService.getBatchMembers(batchId).then(result => {
            if (!cancelled) setBatchMembers(result.members);
        }).catch(error => {
            console.error('Could not load joined batch students:', error);
            if (!cancelled) setBatchMembers([]);
        });
        return () => { cancelled = true; };
    }, [batchId]);

    // Keep the newest message in view
    useEffect(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        const message = text.trim();
        if ((!message && !attachment) || isSending) return;
        setIsSending(true);
        setError('');
        try {
            await appChatService.send({ channel, batchId, senderId: userId, senderName: userName, senderTag: userTag, text: message || '📎 Attachment', replyTo, attachment: attachment ? { type: attachment.type, url: attachment.url } : null });
            setText('');
            setReplyTo(null);
            setAttachment(null);
        } catch (err) {
            console.error('Error sending message:', err);
            setError('Your message was not sent. Please try again.');
        } finally {
            setIsSending(false);
        }
    };

    const handleAttachment = async (file?: File) => {
        if (!file) return;
        const isImage = file.type.startsWith('image/');
        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        if (!isImage && !isPdf) { setError('Choose an image or PDF file.'); return; }
        setIsUploading(true);
        setError('');
        try {
            const url = await uploadToCloudinary(file, undefined, isImage ? 'image' : 'raw');
            setAttachment({ type: isImage ? 'image' : 'pdf', url, name: file.name });
        } catch (uploadError) {
            setError(uploadError instanceof Error ? uploadError.message : 'Could not upload this attachment.');
        } finally { setIsUploading(false); }
    };

    const participants = batchMembers.length > 0 ? batchMembers : Array.from(new Map((messages || []).map(message => [message.senderId, message.senderName])).entries())
        .map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));

    return (
        <section className="bg-[#0B152B] border border-[#17274B] rounded-2xl overflow-hidden" aria-label="Website and app chat">
            <header className="relative flex items-center justify-between gap-3 border-b border-[#17274B] px-4 py-3">
                <div className="min-w-0"><p className="truncate text-sm font-black text-white">{batchName || 'Examinantt Student Community'}</p><p className="text-xs text-slate-400">{APP_CHAT_CHANNELS.find(item => item.id === channel)?.label}</p></div>
                <button type="button" onClick={() => setShowMembers(value => !value)} aria-expanded={showMembers} className="inline-flex items-center gap-2 rounded-xl border border-[#23458A] bg-[#10224A] px-3 py-2 text-xs font-bold text-slate-200"><Users size={15} /> {batchId ? `${batchMembers.length} students` : `${participants.length} chatting`}</button>
                {showMembers && <div className="absolute right-3 top-14 z-20 w-64 rounded-2xl border border-[#23458A] bg-[#0B152B] p-3 shadow-2xl"><p className="mb-2 text-xs font-black uppercase tracking-wider text-slate-400">Chat members · {participants.length}</p>{participants.length ? <ul className="max-h-56 space-y-1 overflow-y-auto">{participants.map(person => <li key={person.id} className="rounded-lg px-2 py-1.5 text-sm font-semibold text-white">{person.name}{person.id === userId ? ' (you)' : ''}</li>)}</ul> : <p className="text-xs text-slate-400">No participants yet.</p>}</div>}
            </header>
            <div className="flex flex-wrap gap-1.5 p-2 border-b border-[#17274B]">
                {APP_CHAT_CHANNELS.map(c => (
                    <button
                        key={c.id}
                        type="button"
                        aria-pressed={channel === c.id}
                        onClick={() => setChannel(c.id)}
                        className={`px-3.5 py-2 rounded-xl text-sm font-bold ${channel === c.id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/5'}`}
                    >
                        {c.label}
                    </button>
                ))}
            </div>

            <div ref={listRef} className="h-[55vh] min-h-72 overflow-y-auto p-4 space-y-3">
                {messages === null && <Loader2 className="animate-spin text-blue-400 mx-auto mt-10" aria-label="Loading messages" />}
                {messages?.length === 0 && !error && (
                    <p className="text-center text-sm text-slate-400 mt-10">No messages yet. Ask the first question.</p>
                )}
                {messages?.map(m => {
                    const isMine = m.senderId === userId;
                    return (
                        <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 ${isMine ? 'bg-blue-700' : 'bg-[#13244a]'}`}>
                                <p className="text-xs font-bold text-slate-300">{isMine ? 'You' : m.senderName}</p>
                                {m.replyToText && (
                                    <p className="mt-1 pl-2 border-l-2 border-slate-400 text-xs text-slate-300 break-words">
                                        <strong>{m.replyToName}</strong>: {m.replyToText}
                                    </p>
                                )}
                                <p className="mt-1 text-sm text-white whitespace-pre-wrap break-words">{m.text}</p>
                                {m.attachmentUrl && (m.attachmentType === 'image'
                                    ? <a href={m.attachmentUrl} target="_blank" rel="noopener noreferrer"><img src={m.attachmentUrl} alt="Chat attachment" className="mt-2 max-h-64 rounded-xl object-contain" /></a>
                                    : <a href={m.attachmentUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-bold text-cyan-200">📄 Open attached PDF</a>)}
                                <div className="mt-1 flex items-center justify-between gap-4 text-xs text-slate-300">
                                    <time dateTime={m.sentAt.toISOString()}>{formatTime(m.sentAt)}</time>
                                    <button type="button" onClick={() => setReplyTo(m)} className="flex items-center gap-1 font-bold hover:text-white">
                                        <Reply size={13} /> Reply
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* The site's floating WhatsApp button covers the bottom right corner */}
            <form onSubmit={handleSend} className="p-3 pr-20 border-t border-[#17274B] space-y-2">
                {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
                {replyTo && (
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                        <span className="truncate">Replying to {replyTo.senderName}: {replyTo.text}</span>
                        <button type="button" onClick={() => setReplyTo(null)} aria-label="Cancel reply" className="p-1 hover:text-white"><X size={14} /></button>
                    </div>
                )}
                {attachment && <div className="flex items-center justify-between gap-2 rounded-xl border border-[#23458A] bg-[#070D1E] px-3 py-2 text-xs text-slate-200"><span className="truncate">Attached: {attachment.name}</span><button type="button" onClick={() => setAttachment(null)} aria-label="Remove attachment"><X size={14} /></button></div>}
                <div className="flex gap-2">
                    <label className={`flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#23458A] bg-[#10224A] px-3 text-slate-200 ${isUploading ? 'opacity-60' : ''}`} title="Attach image or PDF">
                        {isUploading ? <Loader2 size={17} className="animate-spin" /> : <Paperclip size={17} />}
                        <input type="file" accept="image/*,application/pdf,.pdf" disabled={isUploading} className="sr-only" onChange={event => { void handleAttachment(event.target.files?.[0]); event.currentTarget.value = ''; }} />
                    </label>
                    <input
                        value={text}
                        onChange={e => setText(e.target.value)}
                        maxLength={2000}
                        aria-label="Message"
                        placeholder="Type your question or message"
                        className="flex-1 min-w-0 px-4 py-3 bg-[#070D1E] border border-[#17274B] rounded-xl text-sm text-white placeholder:text-slate-400"
                    />
                    <button
                        type="submit"
                        disabled={(!text.trim() && !attachment) || isSending || isUploading}
                        aria-label="Send message"
                        className="px-4 rounded-xl bg-orange-600 text-white disabled:opacity-50"
                    >
                        {isSending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                    </button>
                </div>
            </form>
        </section>
    );
}
