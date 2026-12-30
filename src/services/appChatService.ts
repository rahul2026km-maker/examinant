import { addDoc, collection, onSnapshot, query, serverTimestamp, where } from 'firebase/firestore';
import { db } from '../firebase';
import { postApi } from '../utils/api';

/** The same channels the mobile app shows. */
export const APP_CHAT_CHANNELS = [
    { id: 'general', label: 'General Discussion' },
    { id: 'physics', label: 'Physics Doubts' },
    { id: 'chemistry', label: 'Chemistry Doubts' },
    { id: 'maths', label: 'Maths Doubts' }
] as const;

export interface AppChatMessage {
    id: string;
    channel: string;
    senderId: string;
    senderName: string;
    text: string;
    sentAt: Date;
    replyToName?: string;
    replyToText?: string;
    attachmentType?: 'image' | 'pdf';
    attachmentUrl?: string;
}

interface NewAppChatMessage {
    channel: string;
    batchId?: string;
    senderId: string;
    senderName: string;
    senderTag: string;
    text: string;
    replyTo?: AppChatMessage | null;
    attachment?: { type: 'image' | 'pdf'; url: string } | null;
}

// Collection and field names come from the mobile app (lib/models/community_message_model.dart)
const messagesCollection = collection(db, 'community_messages');

export const appChatService = {
    subscribe: (channel: string, onUpdate: (messages: AppChatMessage[]) => void, onError: (error: Error) => void, batchId?: string) =>
        onSnapshot(query(messagesCollection, where('channel', '==', batchId ? `${batchId}:${channel}` : channel)), snapshot => {
            const messages = snapshot.docs.map(d => {
                const data = d.data();
                return {
                    id: d.id,
                    channel: data.channel,
                    senderId: String(data.senderId || ''),
                    senderName: String(data.senderName || 'Student'),
                    text: String(data.text || ''),
                    // Empty until the server has stored a message that was just sent
                    sentAt: data.timestamp?.toDate?.() || new Date(),
                    replyToName: data.replyToName,
                    replyToText: data.replyToText
                };
            });
            onUpdate(messages.sort((a, b) => a.sentAt.getTime() - b.sentAt.getTime()));
        }, onError),

    send: async ({ replyTo, attachment, text, batchId, ...message }: NewAppChatMessage): Promise<void> => {
        await addDoc(messagesCollection, {
            ...message,
            ...(batchId ? { batchId, channel: `${batchId}:${message.channel}` } : {}),
            text,
            ...(attachment ? { attachmentType: attachment.type, attachmentUrl: attachment.url } : {}),
            senderRole: 'student',
            isTeacherReply: false,
            reactions: {},
            userLikedEmojis: [],
            timestamp: serverTimestamp(),
            ...(replyTo ? {
                replyToId: replyTo.id,
                replyToName: replyTo.senderName,
                replyToText: replyTo.text.length > 50 ? `${replyTo.text.slice(0, 50)}...` : replyTo.text
            } : {})
        });
    },

    getBatchMembers: (batchId: string) => postApi<{ members: { id: string; name: string }[] }>(
        '/api/community/batch-members', { batchId }, { withLogin: true }
    )
};
