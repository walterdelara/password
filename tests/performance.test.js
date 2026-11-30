import test from 'node:test';
import assert from 'node:assert/strict';
import { retryableImport } from '../js/optional-libraries.js';
import { spectatorRenderKey, essentialCachePaths } from '../js/performance-policy.js';
import { readFileSync } from 'node:fs';
test('optional import is deferred and shared across concurrent callers',async()=>{
 let calls=0;const expected={};const load=retryableImport(async()=>{calls++;return expected;});assert.equal(calls,0);const a=load(),b=load();assert.equal(a,b);assert.equal(await a,expected);assert.equal(await load(),expected);assert.equal(calls,1);
});
test('failed optional module download can be retried',async()=>{
 let calls=0;const load=retryableImport(async()=>{if(++calls===1)throw Error('network');return 'ok';});await assert.rejects(load(),/network/);assert.equal(await load(),'ok');assert.equal(calls,2);
});
test('timer and revision alone do not invalidate spectator structural rendering',()=>{
 const original={phase:'playing',time:60,revision:1,word:'APPLE',rack:[{letter:'A',current:true,status:'pending'}],canControl:false,paused:false};
 assert.equal(spectatorRenderKey(original),spectatorRenderKey({...original,time:59,revision:2}));
 for(const change of [{word:'ANT'},{canControl:true},{paused:true},{phase:'turnSummary'},{rack:[{letter:'A',status:'solved'}]}])assert.notEqual(spectatorRenderKey(original),spectatorRenderKey({...original,...change}));
});
test('offline cache includes all split chunks, fonts, manifest, icons and compatibility redirect',()=>{
 const paths=['/index.html','/assets/core.js','/assets/tone.js','/assets/peer.js','/assets/font.woff2','/manifest.webmanifest','/icons/icon-192.png','/spectator.html','/assets/images/password-preview.png','/licenses/NOTICE.txt'];
 assert.deepEqual(essentialCachePaths(paths),paths.slice(0,8));
});
test('PeerJS and Tone are only imported dynamically by application source',()=>{
 for(const path of ['audio.js','connection.js','spectator.js'])assert.doesNotMatch(readFileSync(new URL('../js/'+path,import.meta.url),'utf8'),/\bfrom\s*['"](?:peerjs|tone)['"]/);
 const loader=readFileSync(new URL('../js/optional-libraries.js',import.meta.url),'utf8');assert.match(loader,/import\('peerjs'\)/);assert.match(loader,/import\('tone'\)/);
});
