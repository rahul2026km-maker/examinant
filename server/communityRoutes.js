import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequireUser } from './requireUser.js';
import { isStaff } from './liveAccess.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const cleanName = (profile = {}) => String(profile.fullName || profile.displayName || 'Student').trim().slice(0, 100);

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf'
]);

export const createCommunityRouter = ({ db, verifyIdToken }) => {
  const router = express.Router();
  const requireUser = createRequireUser({ db, verifyIdToken });

  router.post('/community/batch-members', requireUser, async (req, res) => {
    const batchId = req.body?.batchId;
    if (typeof batchId !== 'string' || !batchId || batchId.length > 200 || batchId.includes('/')) {
      return res.status(400).json({ error: 'A valid batch is required.' });
    }
    try {
      if (!isStaff(req.user.role)) {
        const ownEnrollments = await db.collection('users').doc(req.user.uid).collection('enrollments')
          .where('courseId', '==', batchId).get();
        if (!ownEnrollments.docs.some(doc => ['active', 'completed'].includes(doc.data().status))) {
          return res.status(403).json({ error: 'You do not have access to this batch community.' });
        }
      }

      const enrollments = await db.collectionGroup('enrollments').where('courseId', '==', batchId).get();
      const userIds = Array.from(new Set(enrollments.docs
        .filter(doc => ['active', 'completed'].includes(doc.data().status))
        .map(doc => doc.ref.parent.parent?.id)
        .filter(Boolean)));
      const profiles = await Promise.all(userIds.map(async uid => {
        const profile = (await db.collection('users').doc(uid).get()).data() || {};
        return { id: uid, name: cleanName(profile) };
      }));
      const members = profiles.sort((a, b) => a.name.localeCompare(b.name));
      return res.json({ count: members.length, members });
    } catch (error) {
      console.error('Could not load batch community member names:', error);
      return res.status(500).json({ error: 'Could not load the student list.' });
    }
  });

  // Image / PDF attachment upload for Community Chat (Website & Mobile App)
  router.post('/community/upload-attachment', requireUser, async (req, res) => {
    const { fileName, mimeType, base64Data } = req.body || {};
    if (typeof mimeType !== 'string' || !ALLOWED_MIME_TYPES.has(mimeType)) {
      return res.status(400).json({ error: 'Only JPEG, PNG, WebP, GIF images and PDF files are allowed.' });
    }
    if (typeof base64Data !== 'string' || !base64Data.trim()) {
      return res.status(400).json({ error: 'Attachment file data is required.' });
    }

    const stripped = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buffer = Buffer.from(stripped, 'base64');
    if (buffer.length === 0 || buffer.length > 10 * 1024 * 1024) {
      return res.status(400).json({ error: 'Attachment must be between 1 byte and 10 MB.' });
    }

    const attachmentType = mimeType === 'application/pdf' ? 'pdf' : 'image';
    const safeBase = String(fileName || `attachment.${attachmentType === 'pdf' ? 'pdf' : 'png'}`)
      .replace(/[^a-zA-Z0-9._-]/g, '_');

    try {
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET || process.env.VITE_CLOUDINARY_UPLOAD_PRESET;

      if (cloudName && uploadPreset) {
        const resourceType = attachmentType === 'pdf' ? 'raw' : 'image';
        const form = new FormData();
        form.append('file', new Blob([buffer], { type: mimeType }), safeBase);
        form.append('upload_preset', uploadPreset);
        form.append('folder', 'community_attachments');

        const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, {
          method: 'POST',
          body: form
        });
        if (cloudRes.ok) {
          const cloudData = await cloudRes.json();
          if (cloudData.secure_url) {
            return res.json({
              url: cloudData.secure_url,
              attachmentType,
              fileName: safeBase,
              size: buffer.length
            });
          }
        }
      }

      // Local fallback into public/uploads/community
      const uploadDir = path.resolve(__dirname, '..', 'public', 'uploads', 'community');
      fs.mkdirSync(uploadDir, { recursive: true });
      const storedName = `${Date.now()}_${safeBase}`;
      fs.writeFileSync(path.join(uploadDir, storedName), buffer);

      return res.json({
        url: `/uploads/community/${storedName}`,
        attachmentType,
        fileName: safeBase,
        size: buffer.length
      });
    } catch (error) {
      console.error('Community attachment upload failed:', error);
      return res.status(500).json({ error: 'Failed to upload attachment.' });
    }
  });

  return router;
};
