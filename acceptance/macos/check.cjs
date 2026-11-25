'use strict';
// Uses only Node.js built-ins. Each shell gets its own temporary project.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const cp = require('node:child_process');
const net = require('node:net');
const http = require('node:http');
const {randomBytes} = require('node:crypto');
const win = process.platform === 'win32';
const mac = process.platform === 'darwin';
const linux = process.platform === 'linux';
if (!win && !mac && !(linux && process.argv.includes('--self-test'))) {
  console.error('Run on Windows or macOS.'); process.exit(2);
}
const label = win ? 'Windows' : mac ? 'macOS' : 'Linux-self-test';
const report = [label + ' ' + os.release() + ' ' + os.arch(), new Date().toISOString()];
let incomplete = false;
function note(status, item, detail = '') {
  const line = [status, item, detail].filter(Boolean).join(' | ');
  console.log(line); report.push(line);
  if (status === 'FAIL' || status === 'SKIP') incomplete = true;
}
function invoke(file, args, cwd, env = process.env) {
  return cp.spawnSync(file, args, {cwd, env, encoding:'utf8', timeout:15000, windowsHide:true});
}
function portAvailable() {
  return new Promise(resolve => {
    const s = net.createServer();
    s.once('error', () => resolve(false));
    s.listen(8000,'127.0.0.1', () => s.close(() => resolve(true)));
  });
}
function readProbe(route) {
  return new Promise(resolve => {
    const req = http.get({hostname:'127.0.0.1',port:8000,path:route,agent:false}, res => {
      let body = '';
      res.on('data', b => {if (body.length < 256) body += b;});
      res.on('end', () => resolve(res.statusCode === 200 ? body : ''));
      res.on('error', () => resolve(''));
    });
    req.setTimeout(600, () => req.destroy());
    req.on('error', () => resolve(''));
  });
}
const delay = ms => new Promise(resolve => setTimeout(resolve,ms));
async function pythonServer(cwd) {
  if (!(await portAvailable())) return note('SKIP','Python HTTP localhost:8000','Port unavailable.');
  const nonce=randomBytes(12).toString('hex');
  fs.writeFileSync(path.join(cwd,nonce+'.txt'),nonce);
  const child=cp.spawn(win?'py':'python3',[...(win?['-3']:[]),'-m','http.server','8000','--bind','127.0.0.1'],{cwd,windowsHide:true,stdio:'ignore'});
  let stopped=false;
  const closed=new Promise(resolve=>child.once('close',()=>{stopped=true;resolve();}));
  child.on('error',()=>{});
  let received=false;
  try {
    for(let i=0;i<30&&!stopped;i++){
      if(await readProbe('/'+nonce+'.txt')===nonce){received=true;break;}
      await delay(100);
    }
    note(received?'PASS':'FAIL','Python HTTP 200 + matching body at 127.0.0.1:8000');
  } finally {
    if(!stopped && child.pid) {
      if(win) invoke('taskkill',['/PID',String(child.pid),'/T','/F'],cwd);
      else child.kill();
    }
    await Promise.race([closed,delay(1500)]);
    let released = false;
    // On Windows the port can still be busy briefly after the process exits.
    for (let attempt = 0; stopped && attempt <= 15; attempt++) {
      if (attempt > 0) await delay(100);
      released = await portAvailable();
      if (released) break;
    }
    const cleanupDetail = !stopped ? 'Server process did not exit.' :
      !released ? 'Could not bind 127.0.0.1:8000 after retrying.' : '';
    note(released?'PASS':'FAIL','Test server closed and port released',cleanupDetail);
  }
}
async function shellChecks(shell) {
  const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'buildwise-'));
  const project=path.join(cwd,'my-site');
  const env={...process.env,npm_config_offline:'true',npm_config_update_notifier:'false',npm_config_cache:path.join(cwd,'cache'),GIT_CEILING_DIRECTORIES:cwd};
  // Fixture repositories must never inherit an existing Git working tree or index.
  for(const key of Object.keys(env)) if(/^GIT_(DIR|WORK_TREE|INDEX_FILE|COMMON_DIR|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES)$/i.test(key)) delete env[key];
  function shellRun(source, dir=project) {
    return invoke(shell,win?['-NoLogo','-NoProfile','-NonInteractive','-Command',"$ErrorActionPreference='Stop'; "+source]:['-f','-c',source],dir,env);
  }
  function test(title, src, accept, version=false, dir=project) {
    const r=shellRun(src,dir), out=(r.stdout||'').trim();
    const ok=r.status===0 && accept(out);
    const policy=/PSSecurityException|UnauthorizedAccess|execution polic/i.test(r.stderr||'');
    note(ok?'PASS':'FAIL',title,ok?(version?out:''):(policy?'PowerShell policy or access error':r.error?.code || 'Unexpected output or exit status '+r.status));
    return ok;
  }
  try {
    fs.mkdirSync(project);
    fs.copyFileSync(path.join(__dirname,'practice','package.json'),path.join(project,'package.json'));
    fs.writeFileSync(path.join(project,'verify.cjs'),"console.log('BUILDWISE_TEST_RAN');");
    fs.writeFileSync(path.join(project,'.env'),'EXAMPLE=classroom\n');
    fs.writeFileSync(path.join(project,'.gitignore'),'.env\n');
    const probe=shellRun(win?'$PSVersionTable.PSVersion.ToString()':'print -r -- $ZSH_VERSION');
    if(probe.error || probe.status!==0) {note('SKIP',shell,'Shell unavailable');return;}
    note('PASS',shell,(probe.stdout||'').trim());
    test('node -v','node -v',x=>/^v\d+\./.test(x),true);
    const npmCommand = win && shell === 'powershell.exe' ? 'npm.cmd' : 'npm';
    const npmVersion = npmCommand + ' -v';
    const npmAvailable = test(npmVersion,npmVersion,x=>/^\d+\./.test(x),true);
    const diagnoseWithNpmCmd = win && npmCommand === 'npm' && !npmAvailable;
    if(diagnoseWithNpmCmd) test('npm.cmd -v (separate diagnostic)','npm.cmd -v',x=>/^\d+\./.test(x),true);
    test('pwd / ls / cd my-site / cd ..',win?
      "$start=(pwd).Path; if (-not ((ls).Name -contains 'my-site')) {exit 1}; cd my-site; if ((Split-Path -Leaf (pwd).Path) -ne 'my-site') {exit 1}; cd ..; if ((pwd).Path -eq $start) {'OK'}":
      'start=$(pwd); ls | /usr/bin/grep -qx my-site && cd my-site && [[ ${PWD:t} == my-site ]] && cd .. && [[ $(pwd) == $start ]] && print OK',x=>x==='OK',false,cwd);
    if(win) {
      fs.writeFileSync(path.join(project,'hidden.txt'),'x');
      const attr=invoke('attrib',['+H','hidden.txt'],project);
      if(attr.status===0) test('ls -Force finds Hidden attribute', "if (((ls -Force).Name -contains 'hidden.txt') -and ((ls).Name -notcontains 'hidden.txt')) {'OK'}",x=>x==='OK');
      else note('FAIL','Set Hidden attribute for test file');
    } else test('ls -a lists dotfile','ls -a | /usr/bin/grep -x "[.]env"',x=>x==='.env');
    test('Export API_BASE_URL to child process',win?"$Env:API_BASE_URL='https://api.example.com'; node -p process.env.API_BASE_URL":"export API_BASE_URL='https://api.example.com'; node -p process.env.API_BASE_URL",x=>x==='https://api.example.com');
    const npmTest = npmCommand + ' test';
    test(npmTest + ' runs scripts.test',npmTest,x=>x.split(/\r?\n/).includes('BUILDWISE_TEST_RAN'));
    if(diagnoseWithNpmCmd) test('npm.cmd test (separate diagnostic)','npm.cmd test',x=>x.split(/\r?\n/).includes('BUILDWISE_TEST_RAN'));
    function macStub(cmd) {
      return mac && shellRun('command -v '+cmd).stdout.trim()==='/usr/bin/'+cmd && invoke('/usr/bin/xcode-select',['-p'],project).status!==0;
    }
    if(macStub('git')) note('SKIP','Apple git','Developer tools directory unavailable. See manual check.');
    else if(test('git --version','git --version',x=>/^git version \d/.test(x),true)) {
      if(invoke('git',['init','-q'],project,env).status!==0) note('FAIL','Initialize fixture Git repository');
      else {
        test('git ls-files -- .env (untracked)','git ls-files -- .env',x=>x==='');
        test('git check-ignore -v -- .env','git check-ignore -v -- .env',x=>/^\.gitignore:1:\.env\s+\.env$/.test(x));
        if(invoke('git',['add','-f','--','.env'],project,env).status===0)
          test('git ls-files -- .env (tracked fixture)','git ls-files -- .env',x=>x==='.env');
        else note('FAIL','Track dummy .env in fixture');
      }
    }
    const pc=win?'py -3':'python3';
    if(macStub('python3')) note('SKIP','Apple Python','Developer tools directory unavailable.');
    else if(test(pc+' --version',pc+' --version',x=>/^Python 3\./.test(x),true)) await pythonServer(project);
  } finally {fs.rmSync(cwd,{recursive:true,force:true,maxRetries:3});}
}
(async()=>{
  try {for(const sh of (win?['powershell.exe','pwsh.exe']:['/bin/zsh'])) await shellChecks(sh);}
  catch(e){note('FAIL','Unexpected test error',e.code || e.name);}
  const filename='Buildwise-'+label+'-'+new Date().toISOString().replace(/[:.]/g,'-')+'.txt';
  const dir=process.env.BUILDWISE_REPORT_DIR || __dirname;
  fs.writeFileSync(path.join(dir,filename),report.join(os.EOL)+os.EOL);
  console.log('Report: '+filename);process.exitCode=incomplete?1:0;
})();
