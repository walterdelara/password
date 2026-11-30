// Pure policy helpers shared by host and tests.
/** @param {string|null} current @param {{mode?:string,clientId?:string}|null} device @param {boolean} enabled */
export function nextController(current, device, enabled){
 if(device?.mode!=='referee'||typeof device.clientId!=='string')return current;
 return enabled?device.clientId:current===device.clientId?null:current;
}
/** @param {boolean} locked @param {Map<string,unknown>|Set<string>} approved @param {string} clientId */
export function admissionAllowed(locked, approved, clientId){return !locked || approved.has(clientId);}
/** @param {{mode:string,paused:boolean,playing:boolean,source:string,controller?:boolean,action:string}} options */
export function canScore({mode,paused,playing,source,controller,action}){
 if(!playing||paused||!['correct','pass','foul'].includes(action))return false;
 if(source==='local')return mode!=='control'||action==='pass';
 return mode==='control'&&source==='referee'&&controller===true;
}
/** @param {{type?:string,revision?:unknown,action?:string}|null} command @param {number} revision */
export function validCommand(command,revision){return command?.type==='action'&&Number.isSafeInteger(revision)&&command.revision===revision&&['correct','pass','foul'].includes(command.action ?? '');}

// Authority exists only while the explicitly selected referee has a live transport.
/** @param {string|null} current @param {Iterable<[{open:boolean},{mode:string,clientId:string}]>} connections */
export function activeController(current, connections){
 return current!==null && [...connections].some(([conn,info])=>conn.open&&info.mode==='referee'&&info.clientId===current) ? current : null;
}
