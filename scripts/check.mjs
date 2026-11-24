import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const root=process.cwd();
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const html=read('public/index.html'),css=read('public/assets/styles.css'),js=read('public/assets/app.js');
const headers=read('public/_headers'),wrangler=JSON.parse(read('wrangler.jsonc'));
const assert=(condition,message)=>{if(!condition)throw new Error(message);};

assert(wrangler.name==='buildwise-learning','Incorrect Worker name');
assert(wrangler.assets?.directory==='./public','Workers assets must deploy only public/');
assert(!('main' in wrangler),'Static-only app must not require a Worker script');
assert(html.includes('./assets/styles.css'),'HTML CSS path missing');
assert(html.includes('./assets/app.js'),'HTML JS path missing');
assert(html.includes('data-page="home"'),'Logo home navigation missing');
assert(css.length>10000,'Styles unexpectedly short');
assert(js.length>50000,'Lesson content unexpectedly short');
assert((js.match(/"slug":"lesson-/g)||[]).length===35,'Expected 35 lessons');
assert(js.includes('MINI_DIAGRAMS'),'Glossary mini diagrams missing');
assert(js.includes('CHAPTER_SOURCES'),'Chapter sources missing');
assert(js.includes('data-export-progress'),'Progress export UI missing');
assert(js.includes('data-import-progress'),'Progress import UI missing');
assert(headers.includes('Content-Security-Policy'),'Security header missing');
assert(!/(?:AIza[0-9A-Za-z_-]{25}|ghp_[a-zA-Z0-9]{25}|sk-[a-zA-Z0-9]{25})/.test(js),'Potential exposed credential');
new vm.Script(js,{filename:'public/assets/app.js'});
console.log('PASS: Workers Static Assets config; 35 lessons; scripts; progress UI; security header.');
