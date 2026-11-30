import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  extractPrescriptionWithAI,
  isGeminiConfigured,
  summarizeSymptomsWithAI,
} from './server/geminiService.ts';
import type { LanguageCode } from './src/types/healthcare.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiMode: isGeminiConfigured() ? 'gemini' : 'demo',
    });
  });

  app.post('/api/ai/summarize-symptoms', async (req, res) => {
    try {
      const { transcript, language, forceDemo } = req.body ?? {};
      if (typeof transcript !== 'string' || transcript.trim().length < 3) {
        return res.status(400).json({
          error: 'Please provide at least a short symptom description before summarizing.',
        });
      }
      if (transcript.length > 4000) {
        return res.status(400).json({
          error: 'Transcript exceeds maximum allowed length of 4000 characters.',
        });
      }

      const safeLang: LanguageCode = typeof language === 'string' ? (language as LanguageCode) : 'hi';
      const result = await summarizeSymptomsWithAI({
        transcript: transcript.trim(),
        language: safeLang,
        forceDemo: Boolean(forceDemo),
      });

      return res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to process symptoms at this time.';
      console.error('Symptom summarization error:', message);
      return res.status(502).json({
        error: `AI summarization error: ${message}`,
      });
    }
  });

  app.post('/api/ai/extract-prescription', async (req, res) => {
    try {
      const { fileName, mimeType, base64Data, useSampleDemo } = req.body ?? {};
      const safeName = typeof fileName === 'string' ? fileName.slice(0, 160) : 'prescription.jpg';
      const safeMime = typeof mimeType === 'string' ? mimeType.toLowerCase() : 'image/jpeg';

      if (!useSampleDemo) {
        if (!ALLOWED_MIME_TYPES.has(safeMime)) {
          return res.status(400).json({
            error: 'Unsupported file format. Please upload JPG, JPEG, PNG, WEBP, or PDF.',
          });
        }
        if (typeof base64Data !== 'string' || base64Data.length === 0) {
          return res.status(400).json({
            error: 'Missing prescription file content.',
          });
        }
        if (base64Data.length > 14_000_000) {
          return res.status(400).json({
            error: 'Uploaded file exceeds the 10 MB limit.',
          });
        }
      }

      const result = await extractPrescriptionWithAI({
        fileName: safeName,
        mimeType: safeMime === 'image/jpg' ? 'image/jpeg' : safeMime,
        base64Data: typeof base64Data === 'string' ? base64Data : undefined,
        useSampleDemo: Boolean(useSampleDemo),
      });

      return res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to extract prescription details.';
      console.error('Prescription extraction error:', message);
      return res.status(502).json({
        error: `Prescription extraction error: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VaaniCare server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
