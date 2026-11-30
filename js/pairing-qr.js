import QRCode from './vendor/qr/index.js';
import level from './vendor/qr/QRErrorCorrectLevel.js';
export function qrMatrix(link) {
  const code = new QRCode(-1, level.M);
  code.addData(link);
  code.make();
  return code.modules;
}
export function renderQR(canvas, link) {
  const matrix = qrMatrix(link), n = matrix.length, scale = 5, quiet = 4;
  canvas.width = canvas.height = (n + quiet * 2) * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = '#000';
  matrix.forEach((row,y)=>row.forEach((dark,x)=>{if(dark)ctx.fillRect((x+quiet)*scale,(y+quiet)*scale,scale,scale);}));
}
