import test from 'node:test';
import assert from 'node:assert/strict';
import {validClientMessage,consumeBudget,validSnapshot} from '../js/security-policy.js';
import {forMode,authorize,PROTOCOL,parseLink} from '../js/spectator-protocol.js';
import {readFileSync} from 'node:fs';
test('client messages reject arrays, extra fields, unsafe IDs and invalid numeric values',()=>{
 for(const d of [null,[],{}, {type:'action',action:'correct',revision:-1},{type:'action',action:'correct',revision:1,extra:1},{type:'ping',id:Infinity},{type:'quality',rtt:NaN},{type:'quality',rtt:60001}])assert.equal(validClientMessage(d),false);
 for(const d of [{type:'action',action:'correct',revision:0},{type:'ping',id:1},{type:'quality',rtt:24}])assert.equal(validClientMessage(d),true);
});
test('per-connection budget resets and does not grow when exceeded',()=>{const b={start:0,count:0};assert.equal(consumeBudget(b,1,2),true);assert.equal(consumeBudget(b,2,2),true);assert.equal(consumeBudget(b,3,2),false);assert.equal(b.count,2);assert.equal(consumeBudget(b,1001,2),true);assert.equal(b.count,1);});
test('snapshot validation keeps valid audience and referee messages and rejects unexpected authority',()=>{
 const state={phase:'playing',word:'APPLE',rack:[{letter:'A',status:'pending',current:true}]};
 const a=forMode(state,'audience'),r=forMode(state,'referee');assert.equal(validSnapshot(a,'audience'),true);assert.equal(validSnapshot(r,'referee'),true);assert.equal(validSnapshot({...a,word:'APPLE'},'audience'),false);assert.equal(validSnapshot({...a,canControl:true},'audience'),false);assert.equal(validSnapshot({...r,rack:Array(11).fill(r.rack[0])},'referee'),false);assert.equal(validSnapshot({...r,results:[null]},'referee'),false);
});
test('invalid invitation schemes and secret types are rejected',()=>{const id='a'.repeat(32);assert.equal(authorize({protocol:PROTOCOL,clientId:id,secret:[id]},{referee:id},new Set()),null);assert.equal(parseLink('ftp://example.org/#room=password-'+id+'&secret='+id,'https://example.org/'),null);});
test('deployment security headers retain offline worker no-cache rule',()=>{const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));const headers=config.headers.flatMap(x=>x.headers);for(const key of ['Content-Security-Policy','X-Content-Type-Options','Referrer-Policy','Permissions-Policy','X-Frame-Options'])assert.ok(headers.some(h=>h.key===key));assert.ok(config.headers.some(x=>x.source==='/sw.js'&&x.headers.some(h=>h.key==='Cache-Control'&&h.value.includes('no-store'))));});
