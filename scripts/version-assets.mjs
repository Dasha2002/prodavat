import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const files=[];
async function walk(dir){for(const item of await readdir(dir,{withFileTypes:true})){if(['.git','.agents','node_modules','tmp'].includes(item.name))continue;const path=dir+'/'+item.name;if(item.isDirectory())await walk(path);else if(/\.(html|css|js)$/.test(path))files.push(path);}}
await walk('.');files.sort();
const clean=s=>s.replace(/(\.(?:css|js))\?v=[^"'\s)&#]+/g,'$1');
const contents=await Promise.all(files.map(f=>readFile(f,'utf8')));
const version=createHash('sha256').update(contents.map(clean).join('')).digest('hex').slice(0,12);
for(let i=0;i<files.length;i++){let s=clean(contents[i]);s=s.replace(/((?:src|href)=["'][^"']+\.(?:css|js))(["'])/g,`$1?v=${version}$2`).replace(/(@import\s+url\(['"][^'"]+\.css)(['"]\))/g,`$1?v=${version}$2`);if(s!==contents[i])await writeFile(files[i],s);}
console.log('Asset version: '+version);
