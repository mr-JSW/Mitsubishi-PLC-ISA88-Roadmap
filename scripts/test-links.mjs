import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).filter(x=>!['.git','node_modules'].includes(x.name)).flatMap(x=>x.isDirectory()?walk(path.join(dir,x.name)):[path.join(dir,x.name)]);}
test('Markdown 상대 링크와 그림 파일이 존재한다',()=>{
 const failures=[];
 for(const file of walk(root).filter(x=>x.endsWith('.md'))){
  const md=fs.readFileSync(file,'utf8');
  for(const m of md.matchAll(/!?\[[^\]]*\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g)){
   const url=m[1];if(/^(?:https?:|mailto:|#)/i.test(url))continue;
   const relative=decodeURIComponent(url.split('#')[0]);
   if(relative && !fs.existsSync(path.resolve(path.dirname(file),relative)))failures.push(path.relative(root,file)+': '+url);
  }
 }
 assert.deepEqual(failures,[],'Broken internal links:\n'+failures.join('\n'));
});
