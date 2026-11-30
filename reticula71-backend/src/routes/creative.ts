import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { mapUser } from './data';

const router = Router();
const db = new PrismaClient();
const stages = ['Conceito', 'Pré-produção', 'Em produção', 'Publicando', 'Concluído'];
const fail = (message: string, status = 400) => Object.assign(new Error(message), { status });
const text = (value: unknown, name: string, max = 5000) => {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw fail(`${name}: preencha até ${max} caracteres.`);
  return value.trim();
};
const run = (fn: (req: any, res: any) => Promise<any>) => async (req: any, res: any) => {
  try { await fn(req, res); } catch (e: any) {
    res.status(e.status || (e.code === 'P2002' ? 409 : 500)).json({ error: e.status ? e.message : e.code === 'P2002' ? 'Este registro já existe.' : 'Não foi possível concluir. Tente novamente.' });
  }
};
router.use(async (req: any, res, next) => {
  try {
  try { req.userId = (jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET!) as any).id; }
  catch { throw fail('Entre na sua conta para continuar.', 401); }
  req.actor = await db.users.findUnique({ where: { id: req.userId } });
  if (!req.actor) throw fail('Conta não encontrada.', 401);
  next();
  } catch { res.status(401).json({ error: 'Entre na sua conta para continuar.' }); }
});

const owner = async (id: string, userId: string) => {
  const project = await db.projects.findUnique({ where: { id } });
  if (!project) throw fail('Projeto não encontrado.', 404);
  if (project.owner_id !== userId) throw fail('Somente o responsável pode alterar o projeto.', 403);
  return project;
};
const artist = (req: any) => { if (req.actor.user_type !== 'artist') throw fail('Recurso disponível para contas de artista.', 403); };
const includeProject = { owner: true, calls: { include: { interests: { where: { status: 'Aceito' }, include: { user: true } } } } };
const projectDto = (p: any) => ({ ...p, owner: mapUser(p.owner), calls: p.calls.map((c: any) => ({ ...c, interests: c.interests.map((i: any) => ({ id: i.id, status: i.status, user: mapUser(i.user) })) })) });
async function projectData(body: any, userId: string) {
  const stage = body.stage || 'Conceito';
  if (!stages.includes(stage)) throw fail('Etapa inválida.');
  const planned = Number(body.planned_chapters), progress = Number(body.progress || 0);
  if (!Number.isInteger(planned) || planned < 1 || planned > 10000 || !Number.isInteger(progress) || progress < 0 || progress > 100) throw fail('Capítulos ou progresso inválidos.');
  if (body.work_id) {
    const work = await db.works.findUnique({ where: { id: body.work_id } });
    if (!work || work.artist_id !== userId) throw fail('Vincule uma obra da sua própria conta.', 403);
  }
  return { title: text(body.title, 'Título', 255), synopsis: text(body.synopsis, 'Sinopse'), genre: text(body.genre, 'Gênero', 100), stage,
    planned_chapters: planned, progress, cover: typeof body.cover === 'string' ? body.cover : null,
    process: typeof body.process === 'string' ? body.process.slice(0, 10000) : '', work_id: body.work_id || null };
}
router.get('/projects', run(async (req, res) => {
  const rows = await db.projects.findMany({ where: req.query.mine === 'true' ? { owner_id: req.userId } : {}, include: includeProject, orderBy: { updated_at: 'desc' } });
  res.json(rows.map(projectDto));
}));
router.post('/projects', run(async (req, res) => {
  artist(req);
  const p = await db.projects.create({ data: { ...await projectData(req.body, req.userId), owner_id: req.userId }, include: includeProject });
  res.status(201).json(projectDto(p));
}));
router.put('/projects/:id', run(async (req, res) => {
  await owner(req.params.id, req.userId);
  const p = await db.projects.update({ where: { id: req.params.id }, data: await projectData(req.body, req.userId), include: includeProject });
  res.json(projectDto(p));
}));
router.get('/calls', run(async (req, res) => {
  const calls = await db.collaboration_calls.findMany({ include: { project: { include: { owner: true } }, interests: { include: { user: true } } }, orderBy: { created_at: 'desc' } });
  res.json(calls.map(c => ({ ...c, project: { ...c.project, owner: mapUser(c.project.owner) }, interests: c.interests.filter(i => c.project.owner_id === req.userId || i.user_id === req.userId).map(i => ({ ...i, user: mapUser(i.user) })) })));
}));
router.post('/projects/:id/calls', run(async (req, res) => {
  await owner(req.params.id, req.userId);
  const deadline = req.body.deadline ? new Date(req.body.deadline) : null;
  if (deadline && Number.isNaN(deadline.getTime())) throw fail('Prazo inválido.');
  res.status(201).json(await db.collaboration_calls.create({ data: { project_id: req.params.id, role: text(req.body.role, 'Função', 100), description: text(req.body.description, 'Descrição'), location: text(req.body.location || 'Remoto', 'Local', 255), compensation: text(req.body.compensation || 'Colaboração', 'Remuneração', 255), deadline } }));
}));
router.put('/calls/:id', run(async (req, res) => {
  const call = await db.collaboration_calls.findUnique({ where: { id: req.params.id } });
  if (!call) throw fail('Chamado não encontrado.', 404);
  await owner(call.project_id, req.userId);
  if (!['Aberto', 'Encerrado'].includes(req.body.status)) throw fail('Status inválido.');
  res.json(await db.collaboration_calls.update({ where: { id: call.id }, data: { status: req.body.status } }));
}));
router.post('/calls/:id/interests', run(async (req, res) => {
  artist(req);
  const call = await db.collaboration_calls.findUnique({ where: { id: req.params.id }, include: { project: true } });
  if (!call) throw fail('Chamado não encontrado.', 404);
  if (call.project.owner_id === req.userId || call.status !== 'Aberto' || (call.deadline && call.deadline < new Date())) throw fail('Este chamado não aceita sua candidatura.');
  const interest = await db.$transaction(async tx => {
    const result = await tx.collaboration_interests.create({ data: { call_id: call.id, user_id: req.userId, message: text(req.body.message, 'Apresentação', 2000) } });
    await tx.notifications.create({ data: { user_id: call.project.owner_id, text: `${req.actor.artist_name} demonstrou interesse em ${call.role} no projeto ${call.project.title}.`.slice(0, 500), category: 'Colaborações' } });
    return result;
  });
  res.status(201).json(interest);
}));
router.put('/interests/:id', run(async (req, res) => {
  const interest = await db.collaboration_interests.findUnique({ where: { id: req.params.id }, include: { call: { include: { project: true } } } });
  if (!interest) throw fail('Interesse não encontrado.', 404);
  await owner(interest.call.project_id, req.userId);
  if (!['Aceito', 'Recusado'].includes(req.body.status)) throw fail('Status inválido.');
  const result = await db.$transaction(async tx => {
    const changed = await tx.collaboration_interests.update({ where: { id: interest.id }, data: { status: req.body.status } });
    await tx.notifications.create({ data: { user_id: interest.user_id, text: `Seu interesse em ${interest.call.project.title} foi ${req.body.status.toLowerCase()}.`.slice(0,500), category: 'Colaborações' } });
    return changed;
  });
  res.json(result);
}));
router.get('/notifications', run(async (req, res) => res.json(await db.notifications.findMany({ where: { user_id: req.userId }, orderBy: { created_at: 'desc' }, take: 100 }))));
router.put('/notifications/read', run(async (req, res) => res.json(await db.notifications.updateMany({ where: { user_id: req.userId, read: false }, data: { read: true } }))));
router.get('/radar/interests', run(async (req, res) => res.json(await db.radar_interests.findMany({ where: { user_id: req.userId } }))));
router.post('/radar/interests', run(async (req, res) => {
  const { target_id, target_type } = req.body;
  const target = target_type === 'event' ? await db.events.findUnique({ where: { id: target_id } }) : target_type === 'opportunity' ? await db.opportunities.findUnique({ where: { id: target_id } }) : null;
  if (!target) throw fail('Item não encontrado.', 404);
  res.json(await db.radar_interests.upsert({ where: { user_id_target_id_target_type: { user_id: req.userId, target_id, target_type } }, update: {}, create: { user_id: req.userId, target_id, target_type } }));
}));
export default router;
