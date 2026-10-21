import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { mapUser } from './data';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'chave-secreta-axelab-temporaria';

const authenticate = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticação não fornecido.' });
  }

  const token = authHeader.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    req.userId = payload.id;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
};

router.get('/me', authenticate, async (req: any, res) => {
  try {
    const user = await prisma.users.findUnique({
      where: { id: req.userId }
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    return res.json(mapUser(user));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno ao obter usuário autenticado.' });
  }
});

// ROTA DE CADASTRO
router.post('/register', async (req, res) => {
  try {
    const { email, password, artist_name, username, user_type, provider, provider_id } = req.body;

    if (!email || !artist_name || !username) {
      return res.status(400).json({ error: 'Email, nome artístico e username são obrigatórios.' });
    }

    if (!password && !provider) {
      return res.status(400).json({ error: 'Senha ou provedor de autenticação é obrigatório.' });
    }

    // Verifica se o email ou username já existem
    const existingUser = await prisma.users.findFirst({
      where: { OR: [{ email }, { username }] }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Email ou username já estão em uso.' });
    }

    // Criptografa a senha quando fornecida
    const hashedPassword = password ? await bcrypt.hash(password, 10) : undefined;

    // Cria o usuário no banco (gerando um ID único)
    const newUser = await prisma.users.create({
      data: {
        id: crypto.randomUUID(),
        email,
        password_hash: hashedPassword,
        artist_name,
        username,
        user_type: user_type || 'artist',
        provider: provider || 'email',
        provider_id: provider_id || null,
      }
    });

    res.status(201).json({ message: 'Usuário criado com sucesso!', userId: newUser.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno no servidor ao criar usuário.' });
  }
});

// ROTA DE LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Busca o usuário
    const user = await prisma.users.findUnique({ where: { email } });
    if (!user || !user.password_hash) {
      return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    // Compara a senha
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    // Gera o token de acesso
    const token = jwt.sign({ id: user.id, type: user.user_type }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login aprovado!',
      token,
      user: mapUser(user)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno ao fazer login.' });
  }
});

export default router;