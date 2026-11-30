import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth';
import dataRoutes from './routes/data';
import creativeRoutes from './routes/creative';

const app = express();
const prisma = new PrismaClient();
const PORT = Number(process.env.PORT || 3000);
if (!process.env.JWT_SECRET) throw new Error('Configure JWT_SECRET no arquivo .env.');

app.use(cors({
  origin: [
    'http://127.0.0.1:5173',
    'http://localhost:5173',
    ...(process.env.FRONTEND_URL
      ? [process.env.FRONTEND_URL]
      : [])
  ]
}));

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Rota base
app.get('/', (req, res) => {
  res.json({ message: 'Retícula 71 — API' });
});
app.get('/api/health', async (_req, res) => {
  try { await prisma.$queryRaw`SELECT 1`; res.json({ status: 'ok', service: 'reticula71' }); }
  catch { res.status(503).json({ error: 'Banco indisponível.' }); }
});

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api', dataRoutes);
app.use('/api', creativeRoutes);

app.listen(PORT, process.env.HOST || '127.0.0.1', () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});
