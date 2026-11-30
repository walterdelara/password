// Compare actual built files, not source ZIP sizes. Usage: npm run benchmark -- [dist] [baseline.json]
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';
const root = process.argv[2] || 'dist';
async function walk(dir) {
  return (await Promise.all((await readdir(dir,{withFileTypes:true})).map(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]))).flat();
}
const rows = await Promise.all((await walk(root)).sort().map(async file=>{
  const content=await readFile(file);return {path:relative(root,file).replaceAll('\\','/'),bytes:content.length,gzipBytes:gzipSync(content).length};
}));
const html=await readFile(join(root,'index.html'),'utf8');
const initialPaths=new Set([...html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)=["']([^"']+\.(?:js|css))["']/g)].map(m=>m[1].replace(/^\.?(\/)/,'')));
const sum=items=>({files:items.length,bytes:items.reduce((n,f)=>n+f.bytes,0),gzipBytes:items.reduce((n,f)=>n+f.gzipBytes,0)});
const result={directory:root,total:sum(rows),javascript:sum(rows.filter(r=>r.path.endsWith('.js')&&r.path!=='sw.js')),css:sum(rows.filter(r=>r.path.endsWith('.css'))),fonts:sum(rows.filter(r=>/\.(woff2?|ttf)$/.test(r.path))),initialListedJSandCSS:sum(rows.filter(r=>initialPaths.has(r.path))),files:rows};
if(process.argv[3]){
 const baseline=JSON.parse((await readFile(process.argv[3],'utf8')).replace(/^\uFEFF/,''));
 result.comparison=Object.fromEntries(['total','javascript','css','fonts','initialListedJSandCSS'].filter(k=>baseline[k]).map(k=>[k,{deltaBytes:result[k].bytes-baseline[k].bytes,deltaPercent:baseline[k].bytes?Number(((result[k].bytes-baseline[k].bytes)/baseline[k].bytes*100).toFixed(2)):null}]));
}
console.log(JSON.stringify(result,null,2));
