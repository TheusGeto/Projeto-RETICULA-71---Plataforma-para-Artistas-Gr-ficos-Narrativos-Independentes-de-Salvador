import { Router, Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'chave-secreta-reticula71-temporaria';

interface AuthenticatedRequest extends Request {
  userId?: string;
}

const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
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

const getRouteParam = (value: string | string[] | undefined) => {
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }

  return value ?? '';
};

export const mapUser = (user: any, privateFields: any = false) => ({
  id: user.id,
  name: user.artist_name,
  realName: privateFields === true ? user.real_name ?? undefined : undefined,
  username: user.username,
  email: privateFields === true ? user.email : undefined,
  type: user.user_type,
  avatar: user.avatar ?? 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&h=400&fit=crop',
  banner: user.banner ?? undefined,
  bio: user.bio ?? undefined,
  location: user.location ?? 'Salvador, BA',
  gender: user.gender ?? undefined,
  about: user.about ?? undefined,
  specialties: user.specialties ? JSON.parse(user.specialties) : [],
  socialLinks: user.social_links ? JSON.parse(user.social_links) : undefined,
  followers: user.followers_count ?? 0,
  following: user.following_count ?? 0,
  views: user.views ?? 0,
  works: user.works_count ?? 0,
  posts: user.posts_count ?? 0
});

const mapChapter = (chapter: any) => ({
  id: chapter.id,
  chapterNumber: chapter.chapter_number,
  title: chapter.title,
  pages: chapter.pages ? JSON.parse(chapter.pages) : [],
  publishedAt: chapter.published_at.toISOString()
});

const mapWork = (work: any) => ({
  id: work.id,
  title: work.title,
  cover: work.cover ?? '',
  artist: mapUser(work.users),
  category: work.category ?? '',
  tags: work.tags ? JSON.parse(work.tags) : [],
  pages: work.pages,
  likes: work.likes,
  views: work.views,
  description: work.description ?? '',
  type: work.type,
  status: ({ Em_andamento: 'Em andamento', Conclu_da: 'Concluída', Hiato: 'Hiato' } as any)[work.status] || 'Em andamento',
  isDraft: work.is_draft,
  createdAt: work.created_at.toISOString(),
  updatedAt: work.updated_at.toISOString(),
  chapters: work.chapters ? work.chapters.map(mapChapter) : []
});

const mapPost = (post: any) => ({
  id: post.id,
  author: mapUser(post.users),
  content: post.content,
  media: post.media ? JSON.parse(post.media) : undefined,
  mediaType: post.media_type ?? undefined,
  likes: post.likes,
  comments: post.comments,
  createdAt: post.created_at.toISOString(),
  isDraft: post.is_draft
});

async function accessibleTarget(type: string, id: string, userId: string): Promise<boolean> {
  if (type === 'work') { const item = await prisma.works.findUnique({ where: { id } }); return !!item && (!item.is_draft || item.artist_id === userId); }
  if (type === 'post') { const item = await prisma.posts.findUnique({ where: { id } }); return !!item && (!item.is_draft || item.author_id === userId); }
  if (type === 'chapter') { const item = await prisma.chapters.findUnique({ where: { id }, include: { works: true } }); return !!item && (!item.works.is_draft || item.works.artist_id === userId); }
  if (type === 'comment') { const item = await prisma.comments.findUnique({ where: { id } }); return !!item && accessibleTarget(item.target_type, item.target_id, userId); }
  return false;
}
router.use(['/likes', '/bookmarks', '/comments'], async (req: any, res, next) => {
  if (req.method !== 'POST') return next();
  return authenticate(req, res, async () => {
    try { if (typeof req.body.target_id !== 'string' || !await accessibleTarget(req.body.target_type, req.body.target_id, req.userId)) return res.status(404).json({ error: 'Conteúdo indisponível.' }); next(); }
    catch { res.status(400).json({ error: 'Alvo inválido.' }); }
  });
});

router.get('/users', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const query = String(req.query.q || '').trim();
    const whereClause = query
      ? {
          OR: [
            { artist_name: { contains: query } },
            { username: { contains: query } },
            { bio: { contains: query } },
            { location: { contains: query } }
          ]
        }
      : {};

    const users = await prisma.users.findMany({
      where: whereClause,
      orderBy: { followers_count: 'desc' }
    });

    return res.json(users.map(mapUser));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar usuários.' });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma.users.findUnique({
      where: { id },
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    return res.json(mapUser(user));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar usuário.' });
  }
});

router.put('/users/:id', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (req.userId !== id) {
      return res.status(403).json({ error: 'Você não pode editar outro usuário.' });
    }

    // Only build data object with fields that are explicitly provided
    const data: Record<string, any> = {};
    
    // Only update fields if they are provided in the request
    if (updates.username !== undefined && updates.username !== null && updates.username !== '') {
      data.username = updates.username;
    }
    
    if (updates.name !== undefined && updates.name !== null && updates.name !== '') {
      data.artist_name = updates.name;
    } else if (updates.artist_name !== undefined && updates.artist_name !== null && updates.artist_name !== '') {
      data.artist_name = updates.artist_name;
    }
    
    if (updates.realName !== undefined && updates.realName !== null) {
      data.real_name = updates.realName;
    }
    
    if (updates.avatar !== undefined && updates.avatar !== null && updates.avatar !== '') {
      data.avatar = updates.avatar;
    }
    
    if (updates.banner !== undefined && updates.banner !== null && updates.banner !== '') {
      data.banner = updates.banner;
    }
    
    if (updates.bio !== undefined && updates.bio !== null) {
      data.bio = updates.bio;
    }
    
    if (updates.location !== undefined && updates.location !== null && updates.location !== '') {
      data.location = updates.location;
    }
    
    if (updates.gender !== undefined && updates.gender !== null) {
      data.gender = updates.gender;
    }
    
    if (updates.about !== undefined && updates.about !== null) {
      data.about = updates.about;
    }
    
    if (updates.specialties !== undefined && updates.specialties !== null) {
      data.specialties = JSON.stringify(updates.specialties);
    }
    
    if (updates.socialLinks !== undefined && updates.socialLinks !== null) {
      data.social_links = JSON.stringify(updates.socialLinks);
    }

    // Only update if there are actually changes to make
    if (Object.keys(data).length === 0) {
      const user = await prisma.users.findUnique({
        where: { id }
      });
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }
      return res.json(mapUser(user, true));
    }

    const user = await prisma.users.update({
      where: { id },
      data
    });

    return res.json(mapUser(user, true));
  } catch (error) {
    console.error('Error updating user:', error);
    
    // Provide detailed error information
    if (error instanceof Error) {
      return res.status(500).json({ 
        error: 'Erro ao atualizar usuário.',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
    
    return res.status(500).json({ error: 'Erro ao atualizar usuário.' });
  }
});

router.get('/works', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = String(req.query.userId || '');
    const filter = userId ? { artist_id: userId, ...(userId === req.userId ? {} : { is_draft: false }) } : { is_draft: false };

    const works = await prisma.works.findMany({
      where: filter,
      include: {
        users: true,
        chapters: { orderBy: { chapter_number: 'asc' } }
      },
      orderBy: { created_at: 'desc' }
    });

    return res.json(works.map(mapWork));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar obras.' });
  }
});

router.post('/works/:id/views', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const workId = Array.isArray(id) ? id[0] : id;

    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

const existingWork = await prisma.works.findUnique({
      where: { id: workId }
    });

    if (!existingWork) {
      return res.status(404).json({ error: 'Obra não encontrada.' });
    }

    if (existingWork.artist_id === req.userId) {
      const work = await prisma.works.findUnique({
        where: { id: workId },
        include: { users: true, chapters: { orderBy: { chapter_number: 'asc' } } }
      });

      return res.json(mapWork(work));
    }

    const alreadyViewed = await prisma.$queryRaw<Array<{ id: number }>>`
      SELECT id FROM work_views
      WHERE user_id = ${req.userId} AND work_id = ${workId}
      LIMIT 1
    `;

    if (alreadyViewed.length === 0) {
      await prisma.$executeRaw`
        INSERT INTO work_views (user_id, work_id, viewed_at)
        VALUES (${req.userId}, ${workId}, NOW())
      `;

      await prisma.works.update({
        where: { id: workId },
        data: { views: { increment: 1 } }
      });

      await prisma.users.update({
        where: { id: existingWork.artist_id },
        data: { views: { increment: 1 } }
      });
    }

    const updatedWork = await prisma.works.findUnique({
      where: { id: workId },
      include: { users: true, chapters: { orderBy: { chapter_number: 'asc' } } }
    });

    return res.json(mapWork(updatedWork));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao registrar visualização.' });
  }
});

router.post('/works', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const {
      title,
      cover,
      category,
      tags,
      pages,
      description,
      type,
      status,
      isDraft,
      chapters
    } = req.body;

    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    const author = await prisma.users.findUnique({ where: { id: req.userId } });
    if (author?.user_type !== 'artist') return res.status(403).json({ error: 'Somente artistas podem publicar obras.' });
    if (typeof title !== 'string' || !title.trim() || title.length > 255 || (chapters && !Array.isArray(chapters))) return res.status(400).json({ error: 'Dados da obra inválidos.' });
    const work = await prisma.works.create({
      data: {
        id: crypto.randomUUID(),
        title,
        cover,
        category,
        tags: tags ? JSON.stringify(tags) : undefined,
        pages: pages ?? 0,
        description,
        type: type ?? 'post',
        status: ({ 'Em andamento': 'Em_andamento', 'Concluída': 'Conclu_da', Hiato: 'Hiato' } as any)[status] || 'Em_andamento',
        is_draft: isDraft ?? false,
        artist_id: req.userId,
        chapters: chapters
          ? {
              create: chapters.map((chapter: any) => ({
                id: crypto.randomUUID(),
                chapter_number: chapter.chapterNumber,
                title: chapter.title,
                pages: JSON.stringify(chapter.pages || []),
                published_at: chapter.publishedAt ? new Date(chapter.publishedAt) : new Date()
              }))
            }
          : undefined
      },
      include: {
        users: true,
        chapters: { orderBy: { chapter_number: 'asc' } }
      }
    });

    await prisma.users.update({
      where: { id: req.userId },
      data: {
        works_count: {
          increment: work.is_draft ? 0 : 1
        }
      }
    });

    return res.status(201).json(mapWork(work));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao criar obra.' });
  }
});

router.put('/works/:id', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const workId = Array.isArray(id) ? id[0] : id;
    const updates = req.body;

    const existingWork = await prisma.works.findUnique({
      where: { id: workId }
    });

    if (!existingWork) {
      return res.status(404).json({ error: 'Obra não encontrada.' });
    }

    if (existingWork.artist_id !== req.userId) {
      return res.status(403).json({ error: 'Você não pode editar essa obra.' });
    }

    const updateData: any = {
      title: updates.title ?? existingWork.title,
      cover: updates.cover ?? existingWork.cover,
      category: updates.category ?? existingWork.category,
      tags: updates.tags ? JSON.stringify(updates.tags) : existingWork.tags,
      pages: updates.pages ?? existingWork.pages,
      description: updates.description ?? existingWork.description,
      type: updates.type ?? existingWork.type,
      status: updates.status ? ({ 'Em andamento': 'Em_andamento', 'Concluída': 'Conclu_da', Hiato: 'Hiato' } as any)[updates.status] || existingWork.status : existingWork.status,
      is_draft: updates.isDraft ?? existingWork.is_draft,
      updated_at: new Date()
    };

    await prisma.$transaction(async tx => {
      await tx.works.update({ where: { id: workId }, data: updateData });
      if (Array.isArray(updates.chapters)) {
        const existing = await tx.chapters.findMany({ where: { work_id: workId } });
        const known = new Set(existing.map(c => c.id));
        const retained = updates.chapters.filter((c: any) => known.has(c.id)).map((c: any) => c.id);
        await tx.chapters.deleteMany({ where: { work_id: workId, id: { notIn: retained } } });
        for (const [index, chapter] of updates.chapters.entries()) {
          const data = { chapter_number: index + 1, title: String(chapter.title || 'Capítulo ' + (index + 1)), pages: JSON.stringify(chapter.pages || []) };
          if (known.has(chapter.id)) await tx.chapters.update({ where: { id: chapter.id }, data });
          else await tx.chapters.create({ data: { ...data, id: crypto.randomUUID(), work_id: workId } });
        }
        await tx.works.update({ where: { id: workId }, data: { pages: updates.chapters.reduce((n: number, c: any) => n + (c.pages?.length || 0), 0) } });
      }
      if (updates.isDraft !== undefined && updates.isDraft !== existingWork.is_draft) await tx.users.update({ where: { id: existingWork.artist_id }, data: { works_count: { increment: updates.isDraft ? -1 : 1 } } });
    });

    const reloadedWork = await prisma.works.findUnique({
      where: { id: workId },
      include: {
        users: true,
        chapters: { orderBy: { chapter_number: 'asc' } }
      }
    });

    return res.json(mapWork(reloadedWork));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao atualizar obra.' });
  }
});

router.get('/posts', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = String(req.query.userId || '');
    const filter = userId ? { author_id: userId, ...(userId === req.userId ? {} : { is_draft: false }) } : { is_draft: false };

    const posts = await prisma.posts.findMany({
      where: filter,
      include: {
        users: true
      },
      orderBy: { created_at: 'desc' }
    });

    return res.json(posts.map(mapPost));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar postagens.' });
  }
});

router.post('/posts', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { content, media, mediaType, isDraft } = req.body;

    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    const post = await prisma.posts.create({
      data: {
        id: crypto.randomUUID(),
        author_id: req.userId,
        content,
        media: media ? JSON.stringify(media) : undefined,
        media_type: mediaType,
        is_draft: isDraft ?? false
      },
      include: {
        users: true
      }
    });

    await prisma.users.update({
      where: { id: req.userId },
      data: {
        posts_count: {
          increment: post.is_draft ? 0 : 1
        }
      }
    });

    return res.status(201).json(mapPost(post));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao criar postagem.' });
  }
});

router.get('/settings/:userId', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { userId } = req.params;

    if (req.userId !== userId) {
      return res.status(403).json({ error: 'Você não pode acessar as configurações de outro usuário.' });
    }

    const settings = await prisma.settings.findUnique({
      where: { user_id: userId }
    });

    if (!settings) {
      return res.json({ id: null, userId, data: {} });
    }

    return res.json({ id: settings.id, userId: settings.user_id, data: JSON.parse(settings.data) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Falha ao buscar configurações.' });
  }
});

router.put('/settings/:userId', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { userId } = req.params;
    const data = req.body;

    if (req.userId !== userId) {
      return res.status(403).json({ error: 'Você não pode alterar as configurações de outro usuário.' });
    }

    const settings = await prisma.settings.upsert({
      where: { user_id: userId },
      update: {
        data: JSON.stringify(data),
        updated_at: new Date()
      },
      create: {
        user_id: userId,
        data: JSON.stringify(data)
      }
    });

    return res.json({ id: settings.id, userId: settings.user_id, data: JSON.parse(settings.data) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao salvar configurações.' });
  }
});

router.put('/comments/:id/likes', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const id = getRouteParam(req.params.id);
    const { action } = req.body;

    const comment = await prisma.comments.findUnique({
      where: { id }
    });

    if (!comment) {
      return res.status(404).json({ error: 'Comentário não encontrado.' });
    }

    const newLikes = action === 'decrement'
      ? Math.max(0, comment.likes - 1)
      : comment.likes + 1;

    const updatedComment = await prisma.comments.update({
      where: { id },
      data: { likes: newLikes }
    });

    return res.json({ id: updatedComment.id, likes: updatedComment.likes });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Falha ao atualizar likes do comentário.' });
  }
});

router.post('/events', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { title, date, location, image, latitude, longitude } = req.body;

    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    const event = await prisma.events.create({
      data: {
        id: crypto.randomUUID(),
        title,
        date: new Date(date),
        location,
        image, latitude, longitude,
        created_by: req.userId
      }
    });

    return res.status(201).json(event);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao criar evento.' });
  }
});

router.get('/events', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const events = await prisma.events.findMany({
      orderBy: { date: 'asc' }
    });
    return res.json(events);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar eventos.' });
  }
});

router.post('/opportunities', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { title, type, company, deadline, description, salary, hours, institution, latitude, longitude, location } = req.body;

    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    const opportunity = await prisma.opportunities.create({
      data: {
        id: crypto.randomUUID(),
        title,
        type,
        company,
        deadline: new Date(deadline),
        description,
        salary,
        hours,
        institution, latitude, longitude, location,
        created_by: req.userId
      }
    });

    return res.status(201).json(opportunity);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao criar oportunidade.' });
  }
});

router.get('/opportunities', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const opportunities = await prisma.opportunities.findMany({
      orderBy: { deadline: 'asc' }
    });
    return res.json(opportunities);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar oportunidades.' });
  }
});

router.post('/bookmarks', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { target_type, target_id } = req.body;

    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    // Check if already bookmarked
    const existing = await prisma.bookmarks.findUnique({
      where: {
        user_id_target_type_target_id: {
          user_id: req.userId,
          target_type: target_type as any,
          target_id
        }
      }
    });

    if (existing) {
      // Remove bookmark
      await prisma.bookmarks.delete({
        where: { id: existing.id }
      });
      return res.json({ bookmarked: false });
    } else {
      // Add bookmark
      await prisma.bookmarks.create({
        data: {
          user_id: req.userId,
          target_type: target_type as any,
          target_id
        }
      });
      return res.json({ bookmarked: true });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao gerenciar bookmark.' });
  }
});

router.get('/bookmarks', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    const bookmarks = await prisma.bookmarks.findMany({
      where: { user_id: req.userId },
      orderBy: { created_at: 'desc' }
    });

    return res.json(bookmarks);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar bookmarks.' });
  }
});

router.post('/likes', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { target_type, target_id } = req.body;

    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    const targetType = String(target_type) as 'work' | 'post' | 'comment';
    const targetId = String(target_id);

    // Check if already liked
    const existing = await prisma.likes.findUnique({
      where: {
        user_id_target_type_target_id: {
          user_id: req.userId,
          target_type: targetType as any,
          target_id: targetId
        }
      }
    });

    const updateLikeCounter = async (increment: number) => {
      if (targetType === 'work') {
        const currentWork = await prisma.works.findUnique({ where: { id: targetId } });
        if (!currentWork) return 0;

        const nextLikes = Math.max(0, currentWork.likes + increment);
        await prisma.works.update({
          where: { id: targetId },
          data: { likes: nextLikes }
        });
        return nextLikes;
      }

      if (targetType === 'post') {
        const currentPost = await prisma.posts.findUnique({ where: { id: targetId } });
        if (!currentPost) return 0;

        const nextLikes = Math.max(0, currentPost.likes + increment);
        await prisma.posts.update({
          where: { id: targetId },
          data: { likes: nextLikes }
        });
        return nextLikes;
      }

      if (targetType === 'comment') {
        const currentComment = await prisma.comments.findUnique({ where: { id: targetId } });
        if (!currentComment) return 0;

        const nextLikes = Math.max(0, currentComment.likes + increment);
        await prisma.comments.update({
          where: { id: targetId },
          data: { likes: nextLikes }
        });
        return nextLikes;
      }

      return 0;
    };

    if (existing) {
      // Remove like
      await prisma.likes.delete({
        where: { id: existing.id }
      });
      const likeCount = await updateLikeCounter(-1);
      return res.json({ liked: false, likeCount });
    } else {
      // Add like
      await prisma.likes.create({
        data: {
          user_id: req.userId,
          target_type: targetType as any,
          target_id: targetId
        }
      });
      const likeCount = await updateLikeCounter(1);
      return res.json({ liked: true, likeCount });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao gerenciar like.' });
  }
});

router.get('/likes', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    const likes = await prisma.likes.findMany({
      where: { user_id: req.userId },
      orderBy: { created_at: 'desc' }
    });

    return res.json(likes);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar likes.' });
  }
});

router.get('/likes/count/:target_type/:target_id', async (req, res) => {
  try {
    const { target_type, target_id } = req.params;

    const count = await prisma.likes.count({
      where: {
        target_type: target_type as any,
        target_id
      }
    });

    return res.json({ count });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar contagem de likes.' });
  }
});

router.post('/comments', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { target_type, target_id, text } = req.body;

    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    const comment = await prisma.comments.create({
      data: {
        id: crypto.randomUUID(),
        user_id: req.userId,
        target_type: target_type as any,
        target_id,
        text
      },
      include: {
        users: {
          select: {
            id: true,
            artist_name: true,
            avatar: true
          }
        }
      }
    });

    return res.status(201).json({
      id: comment.id,
      user_id: comment.user_id,
      target_type: comment.target_type,
      target_id: comment.target_id,
      text: comment.text,
      likes: comment.likes,
      created_at: comment.created_at,
      author: {
        id: comment.users.id,
        name: comment.users.artist_name,
        avatar: comment.users.avatar
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao criar comentário.' });
  }
});

router.get('/comments/:target_type/:target_id', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { target_type, target_id } = req.params;

    if (!await accessibleTarget(String(req.params.target_type), String(req.params.target_id), req.userId!)) return res.status(404).json({ error: 'Conteúdo indisponível.' });
    const comments = await prisma.comments.findMany({
      where: {
        target_type: target_type as any,
        target_id: String(target_id)
      },
      include: {
        users: {
          select: {
            id: true,
            artist_name: true,
            avatar: true
          }
        }
      },
      orderBy: { created_at: 'asc' }
    });

    const mappedComments = comments.map(comment => ({
      id: comment.id,
      user_id: comment.user_id,
      target_type: comment.target_type,
      target_id: comment.target_id,
      text: comment.text,
      likes: comment.likes,
      created_at: comment.created_at,
      author: {
        id: comment.users.id,
        name: comment.users.artist_name,
        avatar: comment.users.avatar
      }
    }));

    return res.json(mappedComments);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar comentários.' });
  }
});

router.post('/messages', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { receiver_id, content, type } = req.body;

    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    if (typeof content !== 'string' || !content.trim() || content.length > 10000 || typeof receiver_id !== 'string') return res.status(400).json({ error: 'Mensagem inválida.' });
    const recipient = await prisma.users.findUnique({ where: { id: receiver_id }, include: { settings: true } });
    if (!recipient) return res.status(404).json({ error: 'Destinatário não encontrado.' });
    if (recipient.settings && JSON.parse(recipient.settings.data)?.privacy?.allowMessages === false) return res.status(403).json({ error: 'Esta conta não recebe mensagens.' });
    const message = await prisma.messages.create({
      data: {
        id: crypto.randomUUID(),
        sender_id: req.userId,
        receiver_id,
        content,
        type: type || 'text'
      }
    });

    await prisma.notifications.create({ data: { user_id: receiver_id, category: 'Mensagens', text: 'Você recebeu uma nova mensagem.' } });
    return res.status(201).json(message);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao enviar mensagem.' });
  }
});

router.get('/messages', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    const messages = await prisma.messages.findMany({
      where: {
        OR: [
          { sender_id: req.userId },
          { receiver_id: req.userId }
        ]
      },
      include: {
        users_messages_sender_idTousers: {
          select: {
            id: true,
            artist_name: true,
            avatar: true,
            username: true
          }
        },
        users_messages_receiver_idTousers: {
          select: {
            id: true,
            artist_name: true,
            avatar: true,
            username: true
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    const conversations: Record<string, any> = {};

    messages.forEach((message) => {
      const partnerId = message.sender_id === req.userId ? message.receiver_id : message.sender_id;
      if (!conversations[partnerId]) {
        const partner = message.sender_id === req.userId
          ? message.users_messages_receiver_idTousers
          : message.users_messages_sender_idTousers;

        conversations[partnerId] = {
          user: {
            id: partner.id,
            name: partner.artist_name,
            username: partner.username || '',
            avatar: partner.avatar || ''
          },
          lastMessage: {
            id: message.id,
            senderId: message.sender_id,
            receiverId: message.receiver_id,
            content: message.content,
            timestamp: message.created_at.getTime(),
            type: message.type
          },
          unreadCount: 0
        };
      }
    });

    return res.json(Object.values(conversations));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar conversas.' });
  }
});

router.get('/messages/:other_user_id', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const rawOtherUserId = req.params.other_user_id;
    const other_user_id = typeof rawOtherUserId === 'string' ? rawOtherUserId : rawOtherUserId?.[0] || '';

    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    const messages = await prisma.messages.findMany({
      where: {
        OR: [
          { sender_id: req.userId, receiver_id: other_user_id },
          { sender_id: other_user_id, receiver_id: req.userId }
        ]
      },
      orderBy: { created_at: 'asc' }
    });

    return res.json(messages);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar mensagens.' });
  }
});

router.get('/messages/conversations', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    // Buscar todas as mensagens do usuário (enviadas e recebidas)
    const messages = await prisma.messages.findMany({
      where: {
        OR: [
          { sender_id: req.userId },
          { receiver_id: req.userId }
        ]
      },
      include: {
        users_messages_sender_idTousers: {
          select: {
            id: true,
            artist_name: true,
            username: true,
            avatar: true
          }
        },
        users_messages_receiver_idTousers: {
          select: {
            id: true,
            artist_name: true,
            username: true,
            avatar: true
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    // Agrupar por conversa (other user)
    const conversationsMap = new Map();

    messages.forEach(msg => {
      const otherUserId = msg.sender_id === req.userId ? msg.receiver_id : msg.sender_id;
      const otherUser = msg.sender_id === req.userId ? msg.users_messages_receiver_idTousers : msg.users_messages_sender_idTousers;

      if (!conversationsMap.has(otherUserId)) {
        conversationsMap.set(otherUserId, {
          otherUserId,
          otherUser: mapUser(otherUser),
          lastMessage: {
            id: msg.id,
            content: msg.content,
            timestamp: msg.created_at,
            senderId: msg.sender_id
          },
          unreadCount: 0, // TODO: implementar unread logic
          updatedAt: msg.created_at
        });
      }
    });

    const conversations = Array.from(conversationsMap.values()).sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    return res.json(conversations);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar conversas.' });
  }
});

router.post('/follows', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { following_id } = req.body;

    if (!req.userId) {
      return res.status(401).json({ error: 'Autenticação necessária.' });
    }

    if (req.userId === following_id) {
      return res.status(400).json({ error: 'Você não pode seguir a si mesmo.' });
    }

    const existing = await prisma.follows.findUnique({
      where: {
        follower_id_following_id: {
          follower_id: req.userId,
          following_id
        }
      }
    });

    if (existing) {
      await prisma.follows.delete({
        where: { id: existing.id }
      });

      await prisma.users.update({
        where: { id: following_id },
        data: { followers_count: { decrement: 1 } }
      });

      await prisma.users.update({
        where: { id: req.userId },
        data: { following_count: { decrement: 1 } }
      });

      return res.json({ following: false });
    } else {
      await prisma.follows.create({
        data: {
          follower_id: req.userId,
          following_id
        }
      });

      await prisma.users.update({
        where: { id: following_id },
        data: { followers_count: { increment: 1 } }
      });

      await prisma.users.update({
        where: { id: req.userId },
        data: { following_count: { increment: 1 } }
      });

      return res.json({ following: true });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao gerenciar follow.' });
  }
});

router.get('/follows/followers/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;

    const followers = await prisma.follows.findMany({
      where: { following_id: user_id },
      include: {
        users_follows_follower_idTousers: {
          select: {
            id: true,
            artist_name: true,
            avatar: true
          }
        }
      }
    });

    const mappedFollowers = followers.map(follow => ({
      id: follow.users_follows_follower_idTousers.id,
      name: follow.users_follows_follower_idTousers.artist_name,
      avatar: follow.users_follows_follower_idTousers.avatar,
      followed_at: follow.created_at
    }));

    return res.json(mappedFollowers);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar seguidores.' });
  }
});

router.get('/follows/following/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;

    const following = await prisma.follows.findMany({
      where: { follower_id: user_id },
      include: {
        users_follows_following_idTousers: {
          select: {
            id: true,
            artist_name: true,
            avatar: true
          }
        }
      }
    });

    const mappedFollowing = following.map(follow => ({
      id: follow.users_follows_following_idTousers.id,
      name: follow.users_follows_following_idTousers.artist_name,
      avatar: follow.users_follows_following_idTousers.avatar,
      followed_at: follow.created_at
    }));

    return res.json(mappedFollowing);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar seguindo.' });
  }
});

export default router;
