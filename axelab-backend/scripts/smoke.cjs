// Integration checks against the isolated Retícula database. Deletes only accounts created by this run.
require('dotenv').config({ quiet: true });
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
const base = process.env.TEST_API || 'http://127.0.0.1:3000/api';
const created = [];
let checks = 0;
async function request(path, method = 'GET', body, token, status = 200) {
  const r = await fetch(base + path, { method, headers: { 'Content-Type':'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const data = await r.json();
  assert.equal(r.status, status, path + ': ' + (data.error || 'unexpected status'));
  checks++;
  return data;
}
async function account(role) {
  const suffix = crypto.randomBytes(6).toString('hex');
  const password = crypto.randomBytes(18).toString('hex');
  const email = 'test.' + suffix + '@reticula71.invalid';
  const r = await request('/auth/register', 'POST', { email, password, artist_name: 'Teste automatizado', username: 'test_' + suffix, user_type: role }, undefined, 201);
  created.push(r.userId);
  const login = await request('/auth/login', 'POST', { email, password });
  return { ...login, password, email };
}
(async () => {
  assert.equal(new URL(process.env.DATABASE_URL).pathname, '/reticula71_db', 'Never run against the original database');
  await request('/health');
  await request('/projects','GET',undefined,undefined,401);
  const a = await account('artist'), b = await account('artist'), reader = await account('fan');
  const t = a.token, u = b.token;
  await request('/auth/login','POST',{email:a.email,password:'wrong'},undefined,401);
  const me = await request('/auth/me','GET',undefined,t); assert.equal(me.id,a.user.id);
  const publicUser = await request('/users/'+a.user.id); assert.equal(publicUser.email,undefined);
  const draft = await request('/works','POST',{title:'Rascunho de teste',isDraft:true,chapters:[],type:'serial'},t,201);
  const others = await request('/works?userId='+a.user.id,'GET',undefined,u); assert(!others.some(w=>w.id===draft.id));
  await request('/likes','POST',{target_type:'work',target_id:draft.id},u,404);
  await request('/comments/work/'+draft.id,'GET',undefined,u,404);
  await request('/works','POST',{title:'Leitor não publica obra'},reader.token,403);
  const work = await request('/works','POST',{title:'Obra de teste',status:'Em andamento',type:'serial',chapters:[{title:'Um',chapterNumber:1,pages:['data:image/png;base64,iVBORw0KGgo=']}]},t,201);
  assert.equal(work.chapters.length,1);
  const two = await request('/works/'+work.id,'PUT',{chapters:[...work.chapters,{title:'Dois',chapterNumber:2,pages:['page2']}]},t);
  assert.equal(two.chapters.length,2); assert.equal(two.chapters[0].id,work.chapters[0].id);
  const one = await request('/works/'+work.id,'PUT',{chapters:[two.chapters[1]]},t);
  assert.equal(one.chapters.length,1); assert.equal(one.chapters[0].id,two.chapters[1].id);
  await request('/works/'+work.id,'PUT',{title:'Intrusão'},u,403);
  const projectBody = {title:'Projeto de teste',synopsis:'Narrativa de teste',genre:'Quadrinhos',stage:'Conceito',planned_chapters:3,progress:10,work_id:work.id};
  const p = await request('/projects','POST',projectBody,t,201);
  await request('/projects/'+p.id,'PUT',projectBody,u,403);
  await request('/projects','POST',{...projectBody,work_id:null},reader.token,403);
  const call = await request('/projects/'+p.id+'/calls','POST',{role:'Colorização',description:'Páginas de teste'},t,201);
  const i = await request('/calls/'+call.id+'/interests','POST',{message:'Posso colaborar'},u,201);
  await request('/calls/'+call.id+'/interests','POST',{message:'Duplicado'},u,409);
  await request('/interests/'+i.id,'PUT',{status:'Aceito'},u,403);
  await request('/interests/'+i.id,'PUT',{status:'Aceito'},t);
  const projects = await request('/projects','GET',undefined,u); assert(projects.find(x=>x.id===p.id).calls[0].interests.some(x=>x.user.id===b.user.id));
  await request('/messages','POST',{receiver_id:a.user.id,content:'Olá, vamos criar!',type:'text'},u,201);
  const messages = await request('/messages/'+b.user.id,'GET',undefined,t); assert(messages.some(m=>m.content==='Olá, vamos criar!'));
  await request('/settings/'+a.user.id,'PUT',{privacy:{allowMessages:false}},t);
  await request('/messages','POST',{receiver_id:a.user.id,content:'Bloqueada'},u,403);
  await request('/settings/'+a.user.id,'GET',undefined,u,403);
  await request('/likes','POST',{target_type:'work',target_id:work.id},u);
  await request('/comments','POST',{target_type:'work',target_id:work.id,text:'Comentário de teste'},u,201);
  await request('/bookmarks','POST',{target_type:'work',target_id:work.id},u);
  const event = await request('/events','POST',{title:'Evento de teste',date:'2026-12-01',location:'Salvador',latitude:-12.97,longitude:-38.5,image:'data:image/png;base64,'+'A'.repeat(100000)},t,201);
  assert.equal(event.latitude,-12.97);
  await request('/radar/interests','POST',{target_id:event.id,target_type:'event'},u);
  const notices = await request('/notifications','GET',undefined,t); assert(notices.length>=2);
  await request('/notifications/read','PUT',undefined,t);
  assert((await request('/notifications','GET',undefined,t)).every(n=>n.read));
  await request('/auth/account','PUT',{currentPassword:a.password,password:a.password+'x'},t);
  await request('/auth/login','POST',{email:a.email,password:a.password+'x'});
  const persisted = await db.projects.findUnique({where:{id:p.id}}); assert.equal(persisted.work_id,work.id);
  console.log('PASS: '+checks+' HTTP checks; persistence, separate accounts, ownership, drafts, chapters, collaboration, messages, interactions, Radar and account update.');
})().catch(e => { console.error('FAIL:',e.message); process.exitCode=1; }).finally(async()=>{
  for(const id of created) await db.users.delete({where:{id}});
  await db.$disconnect();
});
