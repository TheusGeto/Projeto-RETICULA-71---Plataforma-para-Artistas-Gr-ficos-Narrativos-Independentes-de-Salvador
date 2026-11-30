const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const logs = path.join(root, '.runtime');
fs.mkdirSync(logs, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
function launch(executable, args, cwd, name) {
  const output = fs.openSync(path.join(logs, name + '.log'), 'a');
  const child = spawn(executable, args, { cwd, windowsHide: true, detached: true, stdio: ['ignore', output, output] });
  child.on('error', e => console.error('Falha ao iniciar ' + name + ': ' + e.message));
  child.unref();
  fs.closeSync(output);
  return child.pid;
}
async function ready(url, service) {
  try { const r = await fetch(url, { signal: AbortSignal.timeout(2000) }); if (!r.ok) return false; return service ? (await r.json()).service === service : (await r.text()).includes('Retícula 71'); } catch { return false; }
}
async function portOpen(port, host) {
  return new Promise(resolve => { const socket=net.createConnection({port,host});socket.setTimeout(1500);socket.on('connect',()=>{socket.destroy();resolve(true);});socket.on('error',()=>resolve(false));socket.on('timeout',()=>{socket.destroy();resolve(false);}); });
}
async function waitFor(url, service) {
  for(let n=0;n<60;n++){if(await ready(url,service))return;await sleep(1000);}
  throw new Error('O serviço não ficou pronto. Consulte os arquivos em .runtime.');
}
(async()=>{
  const backend = path.join(root,'reticula71-backend');
  const frontend = path.join(root,'reticula71-frontend');
  const env = require(path.join(backend,'node_modules/dotenv')).config({path:path.join(backend,'.env'),quiet:true}).parsed || {};
  const url = new URL(env.DATABASE_URL);
  if(url.pathname !== '/reticula71_db') throw new Error('O iniciador exige reticula71_db para preservar o banco AxéLab.');
  if(!env.JWT_SECRET) throw new Error('Configure JWT_SECRET no backend.');
  if(!await portOpen(Number(url.port||3306),url.hostname)) {
    if(!['localhost','127.0.0.1'].includes(url.hostname)) throw new Error('Servidor de banco remoto indisponível.');
    const mysql = process.env.RETICULA_MYSQL_EXE || 'C:/xampp/mysql/bin/mysqld.exe';
    if(!fs.existsSync(mysql)) throw new Error('Inicie seu MySQL ou configure RETICULA_MYSQL_EXE.');
    console.log('Iniciando banco local...');
    launch(mysql,['--defaults-file=C:/xampp/mysql/bin/my.ini','--standalone','--innodb-use-native-aio=0'],path.dirname(mysql),'mysql');
    for(let n=0;n<30&&!await portOpen(Number(url.port||3306),url.hostname);n++) await sleep(1000);
  }
  if(!await ready('http://127.0.0.1:3000/api/health','reticula71')) {
    if(await portOpen(3000,'127.0.0.1')) throw new Error('Porta 3000 ocupada por outro serviço. Encerre-o antes de continuar.');
    console.log('Iniciando API...');
    launch(process.execPath,[path.join(backend,'node_modules/ts-node/dist/bin.js'),path.join(backend,'src/server.ts')],backend,'backend');
  }
  await waitFor('http://127.0.0.1:3000/api/health','reticula71');
  if(!await ready('http://127.0.0.1:5173')) {
    if(await portOpen(5173,'127.0.0.1')) throw new Error('Porta 5173 ocupada por outro serviço.');
    console.log('Iniciando interface...');
    launch(process.execPath,[path.join(frontend,'node_modules/vite/bin/vite.js'),'--host','127.0.0.1'],frontend,'frontend');
  }
  await waitFor('http://127.0.0.1:5173');
  if(!process.argv.includes('--no-open')) spawn('cmd.exe',['/c','start','','http://127.0.0.1:5173'],{windowsHide:true,stdio:'ignore'}).unref();
  console.log('Retícula 71 pronta: http://127.0.0.1:5173');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
