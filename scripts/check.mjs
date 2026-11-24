import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const root = process.cwd();
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const html=read('index.html'), css=read('assets/styles.css'), js=read('assets/app.js'), headers=read('_headers');
const assert=(condition,message)=>{if(!condition)throw new Error(message);};

assert(html.includes('./assets/styles.css'), 'HTML is missing CSS path');
assert(html.includes('./assets/app.js'), 'HTML is missing JS path');
assert(html.includes('data-page="home"'), 'Logo home navigation missing');
assert(css.length>10000, 'CSS content unexpectedly short');
assert(js.length>50000, 'Course data unexpectedly short');
assert((js.match(/"slug":"lesson-/g)||[]).length===35, 'Expected 35 courses');
assert(js.includes('MINI_DIAGRAMS'), 'Glossary diagrams missing');
assert(js.includes('CHAPTER_SOURCES'), 'Chapter sources missing');
assert(js.includes('data-export-progress'), 'Local progress export UI missing');
assert(js.includes('data-import-progress'), 'Local progress import UI missing');
assert(headers.includes('Content-Security-Policy'), 'CSP header missing');
assert(!/(?:AIza[0-9A-Za-z_-]{25}|ghp_[a-zA-Z0-9]{25}|sk-[a-zA-Z0-9]{25})/.test(js), 'Possible API credential in public JS');
new vm.Script(js, {filename:'assets/app.js'});
console.log('PASS: Buildwise static assets, 35 lessons, security headers, backup UI and JavaScript syntax.');
