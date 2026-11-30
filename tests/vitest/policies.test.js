import {describe,it,expect} from 'vitest';
import {validClientMessage,consumeBudget,validSnapshot} from '../../js/security-policy.js';
import {canScore,activeController} from '../../js/referee-policy.js';
import {forMode} from '../../js/spectator-protocol.js';
import {safeToUpdate,gainFor} from '../../js/experience-policy.js';
describe('critical policies',()=>{
 it('rejects malformed remote commands',()=>{expect(validClientMessage({type:'action',action:'correct',revision:1})).toBe(true);expect(validClientMessage({type:'action',action:'correct',revision:1,secret:'x'})).toBe(false);});
 it('rate limits and resets',()=>{const b={start:0,count:0};expect(consumeBudget(b,1,1)).toBe(true);expect(consumeBudget(b,2,1)).toBe(false);expect(consumeBudget(b,1001,1)).toBe(true);});
 it('keeps audience read-only and redacted',()=>{const d=forMode({phase:'playing',word:'SECRET',rack:[]},'audience');expect(validSnapshot(d,'audience')).toBe(true);expect(d).not.toHaveProperty('word');expect(validSnapshot({...d,canControl:true},'audience')).toBe(false);});
 it('returns authority after loss',()=>{expect(activeController('a',new Map())).toBeNull();expect(canScore({mode:'standard',paused:false,playing:true,source:'local',action:'correct'})).toBe(true);});
 it('preserves safe updates and volume',()=>{expect(safeToUpdate('game',true)).toBe(false);expect(gainFor(50,80)).toBe(.4);});
});
