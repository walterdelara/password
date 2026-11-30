import test from 'node:test';
import assert from 'node:assert/strict';
import { canScore, admissionAllowed, validCommand } from '../js/referee-policy.js';
const check=(mode,source,action,controller=false,paused=false,playing=true)=>canScore({mode,source,action,controller,paused,playing});
test('local scoring permissions in all configurations',()=>{
 for(const mode of ['standard','monitor'])for(const action of ['correct','pass','foul'])assert.equal(check(mode,'local',action),true);
 assert.equal(check('control','local','correct'),false);assert.equal(check('control','local','foul'),false);assert.equal(check('control','local','pass'),true);
});
test('only controlling referee may score; pause blocks all commands',()=>{
 for(const action of ['correct','pass','foul']){assert.equal(check('control','referee',action,true),true);assert.equal(check('control','referee',action),false);assert.equal(check('control','audience',action,true),false);assert.equal(check('monitor','referee',action,true),false);assert.equal(check('control','referee',action,true,true),false);assert.equal(check('standard','local',action,false,true),false);assert.equal(check('control','referee',action,true,false,false),false);}
});
test('stale or malformed remote commands rejected',()=>{const command={type:'action',action:'correct',revision:9};assert.equal(validCommand(command,9),true);assert.equal(validCommand(command,10),false);assert.equal(validCommand({...command,action:'other'},9),false);assert.equal(validCommand({...command,revision:'9'},9),false);});
test('locked room admits only approved identities',()=>{const approved=new Map([['device','referee']]);assert.equal(admissionAllowed(true,approved,'device'),true);assert.equal(admissionAllowed(true,approved,'new'),false);assert.equal(admissionAllowed(false,approved,'new'),true);approved.delete('device');assert.equal(admissionAllowed(true,approved,'device'),false);});

import { nextController } from '../js/referee-policy.js';
test('per-device control grants, transfers and revokes only authorized referee identities',()=>{
 const a={mode:'referee',clientId:'a'},b={mode:'referee',clientId:'b'},audience={mode:'audience',clientId:'c'};
 assert.equal(nextController(null,a,true),'a');
 assert.equal(nextController('a',b,true),'b');
 assert.equal(nextController('b',a,false),'b');
 assert.equal(nextController('b',b,false),null);
 assert.equal(nextController('b',audience,true),'b');
});

import { activeController } from '../js/referee-policy.js';
test('invitations and read-only devices never grant control',()=>{
 const devices=new Map([[{open:true},{mode:'referee',clientId:'a'}],[{open:true},{mode:'audience',clientId:'b'}]]);
 assert.equal(activeController(null,devices),null);assert.equal(activeController('b',devices),null);
});
test('controller loss revokes authority; reconnect does not restore it',()=>{
 const conn={open:true},info={mode:'referee',clientId:'a'},devices=new Map([[conn,info]]);
 let id=activeController('a',devices);assert.equal(id,'a');conn.open=false;id=activeController(id,devices);assert.equal(id,null);
 devices.clear();devices.set({open:true},info);assert.equal(activeController(id,devices),null);
 for(const action of ['correct','pass','foul'])assert.equal(check('standard','local',action),true);
});
