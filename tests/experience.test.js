import test from 'node:test';
import assert from 'node:assert/strict';
import { clampVolume, gainFor, resolveTheme, safeToUpdate } from '../js/experience-policy.js';
import {readFileSync} from 'node:fs';
test('volume settings are clamped and invalid preferences use defaults',()=>{assert.equal(clampVolume(-2),0);assert.equal(clampVolume(110),100);assert.equal(clampVolume(null,80),80);assert.equal(clampVolume('invalid',60),60);assert.equal(clampVolume('45'),45);});
test('master and channel volumes combine and zero mutes',()=>{assert.equal(gainFor(50,80),.4);assert.equal(gainFor(0,100),0);assert.equal(gainFor(100,0),0);});
test('system theme follows OS without overriding explicit preferences',()=>{assert.equal(resolveTheme('system',true),'dark');assert.equal(resolveTheme('system',false),'light');assert.equal(resolveTheme('light',true),'light');assert.equal(resolveTheme('dark',false),'dark');});
test('manual update only permitted at home outside active play',()=>{assert.equal(safeToUpdate('home',false),true);assert.equal(safeToUpdate('home',true),false);assert.equal(safeToUpdate('home',false,true),false);for(const screen of ['setup','draw','roll','game','turnSummary','leaderboard','spectator'])assert.equal(safeToUpdate(screen,false),false);});
test('generated worker requires explicit activation and checks open windows',()=>{const source=readFileSync(new URL('../scripts/build-worker.mjs',import.meta.url),'utf8');assert.match(source,/PASSWORD_ACTIVATE/);assert.match(source,/clients\.length !== 1/);assert.match(source,/PASSWORD_UPDATE_BLOCKED/);assert.equal((source.match(/self\.skipWaiting\(\)/g)||[]).length,1);});

test('worker activation is refused for multiple windows and allowed for sole requester', async()=>{
 const {mkdtemp, mkdir, writeFile, readFile, rm}=await import('node:fs/promises');
 const {tmpdir}=await import('node:os');const {join}=await import('node:path');const {execFileSync}=await import('node:child_process');const {fileURLToPath}=await import('node:url');const {runInNewContext}=await import('node:vm');
 const root=await mkdtemp(join(tmpdir(),'password-worker-'));
 try{
  await mkdir(join(root,'dist'));await writeFile(join(root,'dist','index.html'),'test');
  execFileSync(process.execPath,[fileURLToPath(new URL('../scripts/build-worker.mjs',import.meta.url))],{cwd:root});
  const script=await readFile(join(root,'dist','sw.js'),'utf8');const handlers={};let clients=[{id:'host'},{id:'other'}],skipped=0,blocked=0;
  const self={addEventListener:(name,fn)=>handlers[name]=fn,clients:{matchAll:async()=>clients},skipWaiting:async()=>{skipped++;}};
  runInNewContext(script,{self,Set});
  const send=async()=>{let job;handlers.message({data:{type:'PASSWORD_ACTIVATE'},source:{id:'host',postMessage:()=>blocked++},waitUntil:p=>job=p});await job;};
  await send();assert.equal(blocked,1);assert.equal(skipped,0);clients=[{id:'host'}];await send();assert.equal(skipped,1);
 }finally{await rm(root,{recursive:true,force:true});}
});
