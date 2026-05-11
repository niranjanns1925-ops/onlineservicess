import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { Resend } from 'resend';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

  app.use(express.json());

  // API Routes
  app.post('/api/notify', async (req, res) => {
    const { email, subject, html } = req.body;

    if (!resend) {
      console.warn('RESEND_API_KEY not configured. Email not sent.');
      return res.status(200).json({ success: true, message: 'Simulated: Resend key missing' });
    }

    try {
      const { data, error } = await resend.emails.send({
        from: 'TN Service Portal <notifications@onboarding.resend.dev>',
        to: [email],
        subject: subject,
        html: html,
      });

      if (error) {
        return res.status(400).json({ success: false, error });
      }

      res.status(200).json({ success: true, data });
    } catch (err) {
      res.status(500).json({ success: false, error: String(err) });
    }
  });

  // Vite Middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
