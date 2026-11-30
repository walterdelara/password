import test from 'node:test';
import assert from 'node:assert/strict';
import { authorize, forMode, makeLink, parseLink, PROTOCOL, quality } from '../js/spectator-protocol.js';
import { qrMatrix } from '../js/pairing-qr.js';
const secrets = {referee:'a'.repeat(32), audience:'b'.repeat(32)}, room='password-'+'c'.repeat(32), clientId='d'.repeat(32), base='https://example.vercel.app/';
const meta = secret => ({protocol:PROTOCOL,clientId,secret});
test('host assigns mode from invitation secret, never client role',()=>{
 assert.equal(authorize({...meta(secrets.audience),mode:'referee'},secrets,new Set()),'audience');
 assert.equal(authorize(meta(secrets.referee),secrets,new Set()),'referee');
 assert.equal(authorize(meta('x'),secrets,new Set()),null);
 assert.equal(authorize(meta(secrets.referee),secrets,new Set([clientId])),null);
 assert.equal(authorize({...meta(secrets.referee),protocol:1},secrets,new Set()),null);
 assert.equal(authorize(meta(secrets.referee),{referee:'e'.repeat(32),audience:secrets.audience},new Set()),null);
});
test('audience snapshot omits secrets including unexpected nested fields',()=>{
 const snapshot={phase:'playing',word:'APPLE',letter:'A',deck:['FUTURE'],identity:{name:'Team',word:'APPLE'},rack:[{letter:'A',status:'pending',word:'APPLE'}],results:[{name:'Team',word:'APPLE',deck:['FUTURE'],score:5}]};
 const a=forMode(snapshot,'audience'), r=forMode(snapshot,'referee');
 assert.equal(a.word,undefined);assert.equal(a.letter,'A');assert.equal(a.mode,'audience');assert.doesNotMatch(JSON.stringify(a),/APPLE|FUTURE/);assert.equal(r.word,'APPLE');assert.equal(snapshot.word,'APPLE');
});
test('both private invitation URLs round-trip and produce QR matrices',()=>{
 for(const mode of ['referee','audience']){
  const link=makeLink(base,room,secrets[mode],mode);assert.deepEqual(parseLink(link,base),{room,secret:secrets[mode],mode});
  const matrix=qrMatrix(link);assert.ok(matrix.length>=21);assert.ok(matrix.every(row=>row.length===matrix.length));
 }
 assert.equal(parseLink('not-a-link',base),null);
});
test('connection quality thresholds',()=>{assert.equal(quality(null),'Measuring…');assert.equal(quality(149),'Good');assert.equal(quality(150),'Fair');assert.equal(quality(400),'Slow');});
