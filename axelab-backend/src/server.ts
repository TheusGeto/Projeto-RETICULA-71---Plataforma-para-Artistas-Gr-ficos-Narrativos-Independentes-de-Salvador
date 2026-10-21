import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth';
import dataRoutes from './routes/data';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Rota base
app.get('/', (req, res) => {
  res.json({ message: 'Bem-vindo à API do AxéLab! Tá tudo funcionando, meu rei!' });
});

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api', dataRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});