'use strict';
// 教材內容在 public/content/，由 loadContent() 載入後組成下列資料
let DATA,UNIT_DIAGRAMS,LESSON_DIAGRAMS,MINI_DIAGRAMS,CORE_TERMS,TERM_MARKS,CHAPTER_SOURCES,GROUP_ICON,QUIZZES,REVIEW;

function showDiagram(spec,cssClass='') {
 if(!spec)return '';
 const nodes=spec.nodes.map(([symbol,title,small],i)=>`${i&&spec.type!=='grid'?'<div class="viz-arrow" aria-hidden="true">→</div>':''}<div class="viz-node"><span class="viz-symbol" aria-hidden="true">${esc(symbol)}</span><strong>${esc(title)}</strong>${small?`<small>${esc(small)}</small>`:''}</div>`).join('');
 const relations = spec.relations?.length
   ? `<ul class="viz-relations">${spec.relations.map(([from, label, to]) =>
     `<li><strong>${esc(from)}</strong> <span>${esc(label)}</span> <strong>${esc(to)}</strong></li>`).join('')}</ul>`
   : '';
 return `<figure class="viz-card ${spec.type==='grid'?'viz-grid':''} ${cssClass}" aria-label="${esc(spec.title)}"><figcaption><div class="viz-kicker">VISUAL GUIDE · 圖解概念</div><h3>${esc(spec.title)}</h3><p class="viz-subtitle">${esc(spec.subtitle||'')}</p></figcaption><div class="viz-flow">${nodes}</div>${relations}${spec.note?`<p class="viz-note">${esc(spec.note)}</p>`:''}</figure>`;
}
function lessonDiagram(c) {
 const diagram = LESSON_DIAGRAMS[c.id];
 const subtitle = diagram.relations?.length
   ? '對照下方標示的網路與儲存關係。'
   : diagram.type === 'grid' ? '比較各部分的分工。' : '先順著圖中的箭頭看一次，再對照下面的文字說明。';
 return showDiagram({...diagram, title:c.title+'｜概念圖', subtitle}, 'lesson-visual');
}

function miniVisual(t){const parts=MINI_DIAGRAMS[t.name];if(!parts)return '';return `<div class="term-visual"><div class="term-visual-label">快速圖解 · 名詞在系統中的位置</div><div class="term-visual-flow">${parts.map((p,i)=>`${i?'<b aria-hidden="true">→</b>':''}<span>${esc(p)}</span>`).join('')}</div></div>`}
function termEntry(t,kind='full'){
 return `<details class="term-entry ${kind==='mini'?'mini':''}" data-term-name="${esc(t.name)}"><summary><span class="term-mark" aria-hidden="true">${TERM_MARKS[t.group]||'✦'}</span><span class="term-heading"><strong>${esc(t.name)}</strong><span class="term-zh">${esc(t.zh)}</span><span class="term-snapshot">${esc(t.desc)}</span></span><span class="term-caret" aria-hidden="true">⌄</span></summary><div class="term-body"><h4>白話解釋</h4><p>${esc(t.desc)}</p><h4>實際使用情境</h4><p>${inlineLessonText(t.use)}</p>${miniVisual(t)}<div class="term-evidence"><a href="${esc((CHAPTER_SOURCES[t.lesson]||[])[0]?.[1]||'#')}" target="_blank" rel="noopener noreferrer">官方核對來源：${esc((CHAPTER_SOURCES[t.lesson]||[])[0]?.[0]||'相關章節')} ↗</a></div><button class="term-lesson" data-lesson="${esc(t.lesson)}">閱讀相關課程：第 ${esc(lesson(t.lesson).number)} 課　↗</button></div></details>`;
}
function featuredTerms(groupId){const terms=DATA.terms.filter(t=>t.group===groupId);const prioritize=CORE_TERMS[groupId]||[];const featured=prioritize.map(n=>terms.find(t=>t.name===n)).filter(Boolean);const rest=terms.filter(t=>!featured.includes(t)).sort((a,b)=>a.name.localeCompare(b.name,'en'));return {all:terms,featured,rest}}
function homeGlossary(){const names=['Port','API','DNS','Docker','Sandbox','Git'];const terms=names.map(n=>DATA.terms.find(t=>t.name===n)).filter(Boolean);return `<section class="guide-intro"><div style="flex:1;position:relative;z-index:1"><div class="guide-badge">GLOSSARY · 隨時查專有名詞</div><h2>碰到看不懂的名詞？直接查。</h2><p>收錄 ${DATA.terms.length} 個中英技術術語，預設全部收合；可以搜尋，或用${zhNum(DATA.groups.length)}大單元按鈕快速篩選。</p><div class="guide-actions"><button class="btn btn-primary" data-page="glossary">開啟全部名詞表　→</button><button class="btn btn-outline" data-page="units">依單元查找</button></div><div class="quick-glossary">${terms.map(t=>`<button data-gototerm="${esc(t.name)}" title="查詢 ${esc(t.name)}"><strong>${esc(t.name)}</strong><small>${esc(t.zh)}</small></button>`).join('')}</div></div><span class="guide-stats">${DATA.terms.length} TERMS　↗</span></section>`}
const terrain=[[10, 90], [34, 86], [63, 81], [81, 72], [59, 65], [36, 60], [27, 51], [48, 46], [66, 39], [54, 30], [43, 24], [50, 12]];
const mountainTopics=['網站原理','終端機','網站部署','安全基礎','AI 協作','除錯驗收','AI 審查','Docker 容器','雲端架構','Linux 自架','應用安全','Agent 安全'];
const previewStations = matchMedia('(max-width:850px), (hover:none)');
previewStations.addEventListener('change', () => { if (state.page === 'units') render(); });
function unitCaption(g){
 const lessons=DATA.lessons.filter(l=>l.group===g.id),count=lessons.filter(l=>complete(l.id)).length;
 return `<small>第 ${g.number} 站 · ${count===lessons.length?'已完成':count?'學習中':'尚未開始'}</small><h2>${esc(g.title)}</h2><p>${esc(g.desc)}</p><p>${count} / ${lessons.length} 課已完成</p><h3>單元課程</h3><ol class="station-lessons">${lessons.map(l=>`<li><a href="?lesson=${encodeURIComponent(l.id)}" data-lesson="${esc(l.id)}"><small>第 ${esc(l.number)} 課</small><strong>${esc(l.title)}</strong>${complete(l.id)?'<span aria-label="已完成">✓</span>':''}</a></li>`).join('')}</ol>${previewStations.matches ? '' : `<button data-cat="${g.id}" class="btn btn-primary">進入單元 →</button>`}`;
}
function units(){
 const groups=DATA.groups,initial=groups.find(g=>DATA.lessons.some(l=>l.group===g.id&&!complete(l.id)))||groups[groups.length-1];
 const conquered=DATA.lessons.every(l=>complete(l.id));
 return `<section class="journey"><header class="page-head"><div class="kicker">LEARNING ATLAS</div><h1>單元學習地圖</h1><p class="sub">從山腳出發，沿山路走完 12 個單元。${previewStations.matches ? '點選站號或站名預覽單元，再從下方列表選一課開始。' : '滑過站名預覽課程，點選站號或站名即可進入單元。'}</p>${conquered?'<p class="summit-message">⚑ 登頂成功！你已完成全部 12 個單元。</p>':''}</header>
 <div class="map-layout"><div class="terrain ${conquered?'conquered':''}" role="group" aria-label="12 個單元站點"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g class="mountain-ink"><path class="skyline" d="M2 89 L10 80 15 77 21 64 24 61 28 48 34 42 37 32 42 27 46 18 50 12 53 17 56 19 59 27 65 30 68 38 72 41 75 51 80 57 83 66 89 73 92 81 99 88"/><path class="crags" d="M50 12 L49 21 52 24 51 28 M46 18 L45 22 43 23 M56 19 L55 23 58 27 M36 42 L40 36 41 33 M75 51 L70 48 69 44 M16 77 L22 71 24 66 M89 73 L83 71 78 67 M59 50 L56 55 53 57 M36 75 L33 79 28 81"/></g><defs><path id="climb-road" d="M10 90 C17 89 28 88 34 86 S56 82 63 81 C72 80 85 76 81 72 C79 69 65 67 59 65 S42 62 36 60 C29 58 23 56 27 51 C30 48 42 48 48 46 S66 43 66 39 C66 34.9 58 33 54 30 S44 28 43 24 C42 21 48 19 50 12"/></defs><use href="#climb-road" class="road-edge"/><use href="#climb-road" class="road-surface"/><use href="#climb-road" class="road-dashes"/></svg><div class="summit-banner"><svg viewBox="0 0 230 136" role="img" aria-label="山頂終點旗"><path class="flagpole" d="M2 136V28"/><g class="flag-cloth"><path class="flag-fabric" d="M2 28 C11.3 28 20.7 29 30 30.2 C39.3 31.3 48.7 32.5 58 32.3 C67.3 32.1 76.7 30.4 86 27.7 C95.3 25 104.7 21.5 114 19.1 C123.3 16.7 132.7 15.8 142 17.6 C151.3 19.3 160.7 23.8 170 29.1 C179.3 34.5 188.7 40.5 198 43.9 C207.3 47.2 216.7 47.7 226 44.2 L226 124.2 C216.7 127.7 207.3 127.2 198 123.9 C188.7 120.5 179.3 114.5 170 109.1 C160.7 103.8 151.3 99.3 142 97.6 C132.7 95.8 123.3 96.7 114 99.1 C104.7 101.5 95.3 105 86 107.7 C76.7 110.4 67.3 112.1 58 112.3 C48.7 112.5 39.3 111.3 30 110.2 C20.7 109 11.3 108 2 108 Z"/></g></svg></div>
 ${groups.map((g,i)=>{const l=DATA.lessons.filter(x=>x.group===g.id),n=l.filter(x=>complete(x.id)).length;const tag=previewStations.matches?'button':'a';const attrs=previewStations.matches?'type="button" aria-controls="station-info"':`href="?unit=${encodeURIComponent(g.id)}" data-cat="${g.id}"`;return `<${tag} ${attrs} class="map-pin ${n===l.length?'finished':n?'started':''}" data-station="${g.id}" style="left:${terrain[i][0]}%;top:${terrain[i][1]}%" aria-label="第 ${g.number} 站 ${esc(g.title)}，已完成 ${n} 課" data-preview="${g.id===initial.id}"><span class="stnum">${g.number}</span><span class="stname">${mountainTopics[i]}</span></${tag}>`}).join('')}
 </div><aside class="station-info" id="station-info">${unitCaption(initial)}</aside></div></section>`;
}
function selectStation(event){
 const pin=event.target.closest('[data-station]');
 if(!pin || (event.type==='pointerover' && event.pointerType==='touch') || (event.type==='focusin' && !pin.matches(':focus-visible')))return;
 if(event.type==='click'){
  if(!previewStations.matches)return;
  document.getElementById('station-info').scrollIntoView({block:'start'});
 }
 if(pin.getAttribute('data-preview')==='true')return;
 for(const item of pin.parentElement.querySelectorAll('[data-station]'))item.setAttribute('data-preview',String(item===pin));
 document.getElementById('station-info').innerHTML=unitCaption(group(pin.dataset.station));
}
for(const type of ['pointerover','focusin','click'])document.getElementById('view').addEventListener(type,selectStation);
function unitPage(){const g=group(state.category)||DATA.groups[0], ls=DATA.lessons.filter(l=>l.group===g.id), t=featuredTerms(g.id), graphic=UNIT_DIAGRAMS[g.id];return `<div class="crumb"><button data-page="units">← 返回單元地圖</button>　/　UNIT ${g.number}</div><section class="unit-hero"><div class="kicker">UNIT ${g.number} · VISUAL LEARNING</div><h1>${esc(g.title)}</h1><p>${esc(g.desc)}　先看概念總覽圖，再從本單元名詞和課程建立完整理解。</p><div class="unit-meta"><span>${ls.length} 篇深度課程</span><span>${t.all.length} 個術語</span><span>包含流程圖與概念圖</span></div></section>${showDiagram(graphic)}<div class="unit-heading" id="unit-glossary"><h2>本單元專有名詞</h2><p>點擊名詞可原地展開，不需離開單元</p></div><div class="unit-terms-top">${t.featured.map(x=>termEntry(x,'mini')).join('')}</div>${t.rest.length?`<details class="unit-more"><summary>＋ 展開另外 ${t.rest.length} 個本單元名詞（仍可逐個收合）</summary><div class="unit-more-grid">${t.rest.map(x=>termEntry(x,'mini')).join('')}</div></details>`:''}<div class="unit-bottom-cta"><span>也可以到全部名詞表搜尋、跨單元比較。</span><button class="btn btn-outline" data-unitglossary="${g.id}">查看本單元全部 ${t.all.length} 個名詞 →</button></div><div class="unit-heading" id="unit-lessons"><h2>學習章節</h2><p>建議按順序閱讀，也可以跳選</p></div><div class="cards">${ls.map(lessonCard).join('')}</div><div class="unit-bottom-cta"><span>還想了解其他領域的關係？</span><button class="btn btn-outline" data-page="units">← 查看學習單元</button></div>`}

const ICON={home:'⌂',units:'◇',unit:'◇',library:'▦',search:'<svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="vertical-align:-.125em"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>',glossary:'≡',progress:'◉',reader:'▤',audit:'⚑'};

let state={page:'home',category:'all',termGroup:'all',chapter:'05',q:'',completed:load('bw_done',[]),saved:load('bw_saved',[]),theme:load('bw_theme','sand'),fontSize:load('bw_font',16),quizAnswers:{}};
function load(key,fallback){try{const t=localStorage.getItem(key);return t===null?fallback:JSON.parse(t)}catch{return fallback}}
function persist(){try{localStorage.setItem('bw_done',JSON.stringify(state.completed));localStorage.setItem('bw_saved',JSON.stringify(state.saved));localStorage.setItem('bw_theme',JSON.stringify(state.theme));localStorage.setItem('bw_font',JSON.stringify(state.fontSize))}catch{}}
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const group=id=>DATA.groups.find(g=>g.id===id);
const lesson=id=>DATA.lessons.find(l=>l.id===id);
const complete=id=>state.completed.includes(id);
const saved=id=>state.saved.includes(id);
const ratio=()=>Math.round(100*state.completed.length/DATA.lessons.length);
function navBtn(page,label){return `<button class="nav-btn ${state.page===page?'active':''}" data-page="${page}"><span class="ni">${ICON[page]}</span>${label}</button>`}
const mobileNavShapes = {
 home: '<path d="M3 11 12 3l9 8v10H3Z"/>',
 units: '<path d="m12 2 10 10-10 10L2 12Z"/>',
 search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 glossary: '<path d="M3 5h18M3 12h18M3 19h18"/>',
 progress: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/>'
};
function nav(){const links=[['home','學習首頁'],['units','單元分類'],['search','搜尋內容'],['glossary','專有名詞'],['progress','學習進度'],['audit','內容查核']];document.getElementById('side-nav').innerHTML=links.map(([p,t])=>navBtn(p,t)).join('');const mobile=[['home','首頁'],['units','單元'],['search','搜尋'],['glossary','詞典'],['progress','進度']];document.getElementById('bottom-nav').innerHTML=mobile.map(([p,t])=>`<button class="${state.page===p||(p==='units'&&state.page==='unit')?'active':''}" data-page="${p}" aria-label="${t}"><svg class="mobile-nav-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${mobileNavShapes[p]}</svg><span>${t}</span></button>`).join('')}
function page(p){state.page=p;if(p==='glossary')state.termGroup='all';state.q='';render();window.scrollTo({top:0,behavior:'instant'})}
function openLesson(id){state.chapter=id;state.page='reader';state.q='';render();window.scrollTo({top:0,behavior:'instant'})}
function setCat(id){state.category=id;state.page=id==='all'?'library':'unit';state.q='';render();window.scrollTo({top:0,behavior:'instant'})}
function toggleDone(id){state.completed=complete(id)?state.completed.filter(x=>x!==id):[...state.completed,id];persist();render()}
function toggleSave(id){state.saved=saved(id)?state.saved.filter(x=>x!==id):[...state.saved,id];persist();render()}
function groupCard(g){const num=DATA.lessons.filter(l=>l.group===g.id).length;return `<button class="group-card" data-cat="${g.id}"><div class="group-ico">${GROUP_ICON[g.id]}</div><span class="group-num">UNIT ${g.number} · ${num} LESSONS</span><div class="group-title">${esc(g.title)}</div><p class="group-desc">${esc(g.desc)}</p><span class="tiny-link">探索主題　↗</span></button>`}
function lessonCard(l){return `<button class="lesson-card" data-lesson="${l.id}"><span class="meta">第 ${l.number} 課 · ${esc(group(l.group).title)} · 完整詳解</span><div class="lesson-title">${esc(l.title)}</div><div class="lesson-desc">${esc(l.takeaway)}</div><div class="lesson-foot"><span>${l.minutes?`◷ ${l.minutes} 分鐘 · `:''}${esc(l.level)}</span><span class="${complete(l.id)?'dot-complete':''}">${complete(l.id)?'✓ 已完成': '閱讀 →'}</span></div></button>`}
function home(){const next=DATA.lessons.find(l=>!complete(l.id))||DATA.lessons[4];return `<section class="hero"><div class="hero-copy"><div class="kicker">LEARN · BUILD · UNDERSTAND</div><h1>從看懂原理<br>到做出可靠的軟體</h1><p>從網站運作原理、部署、Docker 到資訊安全與 Git，透過白話解說和實際案例，一步步建立能應用的開發知識。</p><div class="actions"><button class="btn btn-white" data-lesson="${next.id}">開始學習　→</button><button class="btn btn-softdark" data-page="library">探索課程</button></div></div></section><section class="stats" aria-label="快速前往學習內容"><button type="button" class="stat" data-page="units" aria-label="查看 ${DATA.groups.length} 個學習單元"><div class="stat-icon">▦</div><div><div class="stat-value">${DATA.groups.length}</div><div class="stat-label">學習單元</div></div><span class="stat-arrow" aria-hidden="true">↗</span></button><button type="button" class="stat" data-page="library" aria-label="查看 ${DATA.lessons.length} 篇主題章節"><div class="stat-icon">▤</div><div><div class="stat-value">${DATA.lessons.length}</div><div class="stat-label">主題章節</div></div><span class="stat-arrow" aria-hidden="true">↗</span></button><button type="button" class="stat" data-page="progress" aria-label="查看目前學習進度 ${ratio()}%"><div class="stat-icon">◎</div><div><div class="stat-value">${ratio()}%</div><div class="stat-label">目前完成</div></div><span class="stat-arrow" aria-hidden="true">↗</span></button></section>${homeGlossary()}${themeGrid()}<div class="section-row"><h2>探索你的學習地圖</h2><button class="plain-link" data-page="library">查看全部課程 →</button></div><div class="groupgrid">${DATA.groups.map(groupCard).join('')}</div><div class="two-up"><section class="feature"><span class="feature-tag">推薦下一步</span><h3 style="margin-top:13px">${esc(next.title)}</h3><p>${esc(next.takeaway)}</p><button class="btn btn-primary" data-lesson="${next.id}">進入第 ${next.number} 課　→</button></section><section class="feature"><h3>你的學習進度</h3><p>一步一步建立可以實際應用的知識。這裡的進度只儲存在本機瀏覽器。</p><div class="progress-line"><div class="progress-fill" style="width:${ratio()}%"></div></div><span class="smallstat">${state.completed.length} / ${DATA.lessons.length} 已完成</span><div style="margin-top:17px"><button class="plain-link" data-page="progress">查看學習紀錄 →</button></div></section></div>`}
function libraryResults(){const ls=state.category==='all'?DATA.lessons:DATA.lessons.filter(l=>l.group===state.category);const q=state.q.trim().toLowerCase();const filtered=ls.filter(l=>!q||(l.title+l.takeaway+l.paragraphs.join(' ')+l.extra.map(x=>x.text).join(' ')+l.walkthrough.title+l.walkthrough.steps.map(x=>x.text).join(' ')+group(l.group).title).toLowerCase().includes(q));return `<div class="section-row"><h2>${state.category==='all'?'完整章節':group(state.category).title}</h2><span class="smallstat">${filtered.length} 堂課</span></div><div class="cards">${filtered.length?filtered.map(lessonCard).join(''):'<div class="noresult">沒有找到符合的課程，請換個關鍵字。</div>'}</div>`;}
function library(){return `<div class="page-head"><div class="kicker">CURRICULUM</div><h1>所有課程</h1><p class="sub">依照主題循序學習，也能隨時挑選需要的章節。課程依照分類資料自動產生目錄。未來新增章節只需補充教材資料。</p></div><div class="filterbar"><button class="chip ${state.category==='all'?'active':''}" data-cat="all">全部 · ${DATA.lessons.length}</button>${DATA.groups.map(g=>`<button class="chip ${state.category===g.id?'active':''}" data-cat="${g.id}">${esc(g.title.split('、')[0])}</button>`).join('')}</div><label class="searchfield" style="margin-bottom:23px"><span>⌕</span><input id="filter-input" placeholder="搜尋課程名稱、主題..." value="${esc(state.q)}" autocomplete="off"/></label><div id="filter-results">${libraryResults()}</div>`;}
function extraDiagram(id){
 if(id==='05')return `<div class="diagram-mini"><div class="mini-block">本機瀏覽器<br><small>localhost</small></div><span class="mini-arr">→</span><div class="mini-block">Port 8000<br><small>測試服務</small></div></div><pre class="code">http://localhost:8000</pre>`;
 if(id==='15')return `<div class="diagram-mini"><div class="mini-block">Dockerfile</div><span class="mini-arr">→</span><div class="mini-block">Image</div><span class="mini-arr">→</span><div class="mini-block">Container</div></div>`;
 if(id==='24')return `<div class="diagram-mini"><div class="mini-block">Commit A</div><span class="mini-arr">→</span><div class="mini-block">新 Branch</div><span class="mini-arr">→</span><div class="mini-block">PR / Merge</div></div>`;
 return '';
}

function lessonSources(c){return (CHAPTER_SOURCES[c.id]||[]).map(x=>`<a href="${esc(x[1])}" rel="noopener noreferrer" target="_blank">↗ ${esc(x[0])}</a>`).join('')}
function paletteCard(t){return `<button class="theme-card ${state.theme===t.id?'selected':''}" data-theme="${t.id}" aria-pressed="${state.theme===t.id}"><span class="theme-mock" style="background:${t.bg};border-color:${t.line}"><span style="background:${t.hero}"></span><i style="background:${t.card}"><b style="background:${t.accent}"></b><em style="background:${t.ink}"></em><em style="background:${t.line}"></em></i></span><span class="theme-card-title">${esc(t.name)} ${state.theme===t.id?'✓':''}</span><span class="theme-card-desc">${esc(t.note)}</span></button>`}
const THEMES=[
{id:'editorial',name:'墨藍暖白',note:'暖白紙色・淡金重點',bg:'#FBF8F0',card:'#FFFEFA',ink:'#253442',line:'#DDDCD4',hero:'#0C1723',accent:'#4D698A'},
{id:'sand',name:'暖砂陶土',note:'牛奶巧克力・泡泡糖粉',bg:'#faf6ef',card:'#fffdf9',ink:'#42322a',line:'#eadfd2',hero:'#593D32',accent:'#FFE6EA'}
];
function themeGrid(){return `<section class="palette-section"><div class="section-row"><h2>選擇你的閱讀配色</h2><span class="smallstat">點選即可立即切換全站</span></div><div class="theme-grid">${THEMES.map(paletteCard).join('')}</div></section>`}
function refreshPalette(){const panel=document.getElementById('palette-options');if(panel)panel.innerHTML=THEMES.map(t=>`<button class="palette-item ${state.theme===t.id?'chosen':''}" data-theme="${t.id}"><span class="palette-dots"><i style="background:${t.bg}"></i><i style="background:${t.accent}"></i><i style="background:${t.hero}"></i></span><span><strong>${esc(t.name)}</strong><small>${esc(t.note)}</small></span><span>${state.theme===t.id?'✓':''}</span></button>`).join('')}
function setTheme(id){if(!THEMES.some(x=>x.id===id))return;state.theme=id;persist();render()}
// Render the Markdown used in lesson data as escaped text and a limited set of elements.
function inlineLessonText(value) {
 const text = String(value ?? '');
 const tokens = /`([^`\n]+)`|\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g;
 let html = '', end = 0;
 for (const match of text.matchAll(tokens)) {
  html += esc(text.slice(end, match.index));
  if (match[1]) html += `<code>${esc(match[1])}</code>`;
  else if (match[2]) html += `<strong>${inlineLessonText(match[2])}</strong>`;
  else html += `<a href="${esc(match[4])}" target="_blank" rel="noopener noreferrer">${esc(match[3])}</a>`;
  end = match.index + match[0].length;
 }
 return html + esc(text.slice(end));
}

function renderLessonText(text) {
 const lines = text.split(/\r?\n/);
 const out = [];
 const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim());
 const fence = /^```[\w-]*\s*$|^~~~[\w-]*\s*$/;
 const list = /^(\d+\.)\s+|^[-*]\s+/;
 for (let i = 0; i < lines.length;) {
  const line = lines[i];
  if (!line.trim()) { i++; continue; }
  if (fence.test(line)) {
   const code = [];
   i++;
   while (i < lines.length && !fence.test(lines[i])) code.push(lines[i++]);
   if (i < lines.length) i++;
   out.push(`<pre class="code"><code>${esc(code.join('\n'))}</code></pre>`);
  } else if (line.trim().startsWith('|') && lines[i+1]?.trim().startsWith('|') &&
             cells(lines[i+1]).every(cell => /^:?-{3,}:?$/.test(cell))) {
   const row = (items, tag) => `<tr>${items.map(item =>
     `<${tag}${tag==='th'?' scope="col"':''}>${inlineLessonText(item)}</${tag}>`).join('')}</tr>`;
   const head = row(cells(line), 'th');
   const rows = [];
   i += 2;
   while (lines[i]?.trim().startsWith('|')) rows.push(row(cells(lines[i++]), 'td'));
   out.push(`<div class="lesson-table-wrap" tabindex="0" role="region" aria-label="教材比較表"><table><thead>${head}</thead><tbody>${rows.join('')}</tbody></table></div>`);
  } else if (list.test(line)) {
   const tag = /^\d/.test(line) ? 'ol' : 'ul';
   const items = [];
   while (lines[i] && list.test(lines[i]) && (/^\d/.test(lines[i]) ? 'ol' : 'ul') === tag) {
    items.push(`<li>${inlineLessonText(lines[i++].replace(list, ''))}</li>`);
   }
   out.push(`<${tag}>${items.join('')}</${tag}>`);
  } else {
   const body = [line];
   i++;
   while (lines[i]?.trim() && !fence.test(lines[i]) && !list.test(lines[i]) && !lines[i].trim().startsWith('|')) {
    body.push(lines[i++]);
   }
   out.push(`<p>${body.map(inlineLessonText).join('<br>')}</p>`);
  }
 }
 return out.join('');
}

function renderWalkthrough(walkthrough) {
 const context = renderLessonText(walkthrough.context);
 if (!walkthrough.steps.length) return context;
 const steps = walkthrough.steps.map((step,i)=>`<div class="case-step">
   <span class="case-num">${String(i+1).padStart(2,'0')}</span>
   <div>${step.label?`<strong>${inlineLessonText(step.label)}</strong>`:''}${renderLessonText(step.text)}</div>
 </div>`).join('');
 return context + `<div class="case-flow">${steps}</div>`;
}

function lessonPager(prev, next, position) {
 return `<nav class="article-pager article-pager-${position}" aria-label="${position === 'top' ? '章首' : '章末'}課程翻頁"><button class="pager" ${prev?`data-lesson="${prev.id}"`:'disabled'}>← 上一課<strong>${prev?esc(prev.title):'已是第一課'}</strong></button><button class="pager" style="text-align:right" ${next?`data-lesson="${next.id}"`:'disabled'}>下一課 →<strong>${next?esc(next.title):'已是最後一課'}</strong></button></nav>`;
}
function reader(){
 const c=lesson(state.chapter)||DATA.lessons[0],g=group(c.group),idx=DATA.lessons.findIndex(l=>l.id===c.id),prev=DATA.lessons[idx-1],next=DATA.lessons[idx+1],q=QUIZZES[c.id];
 const toc=[['basics','核心概念'],['visual','本章概念圖'],...(c.deepIntro?[['deep-intro','深入解說']]:[]),...c.extra.map((s,i)=>['deep'+i,s.title]),['scenario','通用情境'],['walkthrough','實際案例拆解'],['points','重點與誤解'],['related','相關術語'],['practice','動手練習'],['sources','官方查核來源']];
 const tocHtml=toc.map(([id,title])=>`<a href="#${id}" class="toc-link">${esc(title)}</a>`).join('');
 return `<article class="reader reader-wide"><header class="reader-intro"><div class="crumb"><button data-page="library">全部課程</button>　/　<a href="?unit=${encodeURIComponent(g.id)}">${esc(g.title)}</a>　/　第 ${c.number} 課</div><div class="kicker">UNIT ${g.number} · LESSON ${c.number} / 完整內容</div><h1>${esc(c.title)}</h1><div class="reader-meta">${c.minutes?`<span>◷ 約 ${c.minutes} 分鐘</span><span>·</span>`:''}<span>${esc(c.level)}</span><span>·</span><span>完整解說＋案例＋測驗</span></div><div class="lead">${esc(c.takeaway)}</div><div class="actions" style="margin-bottom:22px"><button class="btn btn-outline" data-save="${c.id}">${saved(c.id)?'★ 已收藏':'☆ 收藏這課'}</button><button class="btn ${complete(c.id)?'btn-ghost':'btn-primary'}" data-done="${c.id}">${complete(c.id)?'✓ 已完成':'✓ 標記已學會'}</button><div class="font-controls"><button data-font="minus" title="縮小文字">A−</button><span>字級</span><button data-font="plus" title="放大文字">A＋</button></div></div>
 </header>${lessonPager(prev,next,'top')}<div class="reader-layout"><div><details class="mobile-toc"><summary>本章目錄（點選跳轉）</summary>${tocHtml}</details><div class="reader-body"><div class="quote"><strong>◈ 先用比喻理解　</strong>${esc(c.analogy)}</div><section id="basics" class="lesson-section"><h2>核心概念：先理解什麼是 ${esc(c.title)}</h2>${c.paragraphs.map(renderLessonText).join('')}${extraDiagram(c.id)}</section><section id="visual" class="lesson-section"><h2>本章概念圖｜看懂各部分怎麼連起來</h2>${lessonDiagram(c)}</section>${c.deepIntro?`<section id="deep-intro" class="lesson-section"><h2>深入解說</h2>${renderLessonText(c.deepIntro)}</section>`:''}${c.extra.map((section,i)=>`<section id="deep${i}" class="lesson-section"><h2><span class="section-index">${String(i+1).padStart(2,'0')}</span> ${esc(section.title)}</h2>${renderLessonText(section.text)}</section>`).join('')}<section id="scenario" class="lesson-section"><h2>一個不依賴特定專案的情境</h2><div class="general-example"><div class="example-kicker">GENERAL EXAMPLE</div>${renderLessonText(c.example)}</div></section><section id="walkthrough" class="lesson-section"><h2>實際應用案例｜${esc(c.walkthrough.title)}</h2>${renderWalkthrough(c.walkthrough)}<div class="case-insight"><strong>把案例轉成觀念</strong>${renderLessonText(c.walkthrough.insight)}</div></section><section id="points" class="lesson-section"><h2>重點整理與常見誤解</h2>${c.keypoints.map(p=>`<div class="bulletline"><span class="tick">✓</span><span>${inlineLessonText(p)}</span></div>`).join('')}<div class="quote notice"><strong>容易誤解的地方　</strong>${renderLessonText(c.caution)}</div></section><section id="related" class="lesson-section"><h2>本章相關專有名詞</h2><p class="term-hint">點擊下方名詞即可在這裡展開解釋和應用，不會跳走。</p><div class="terms-in-lesson">${DATA.terms.filter(t=>t.lesson===c.id||(c.id==='09'&&['Hosting','Worker','Serverless'].includes(t.name))||(c.id==='18'&&['Sandbox','Prompt Injection','Least Privilege'].includes(t.name))).slice(0,12).map(t=>termEntry(t,'mini')).join('')}</div><p class="term-hint" style="margin-top:15px"><button class="plain-link" data-unitglossary="${c.group}">查看本單元全部名詞 →</button></p></section><section id="practice" class="lesson-section"><h2>自我練習</h2><div class="quote task"><strong>試著用自己的話回答　</strong>${inlineLessonText(c.exercise)}</div><h3>小測驗</h3><p>${inlineLessonText(q.q)}</p><div class="quiz-opts">${q.options.map((o,i)=>`<button class="quiz-opt ${state.quizAnswers[c.id]===i?(i===q.correct?'correct':'wrong'):''}" data-quiz="${c.id}" data-answer="${i}">${String.fromCharCode(65+i)}　${inlineLessonText(o)}</button>`).join('')}</div>${state.quizAnswers[c.id]!==undefined?`<p class="quiz-feedback">${state.quizAnswers[c.id]===q.correct?'✓ 答對了。':'再想想。'} ${inlineLessonText(q.tip)}</p>`:''}</section><section id="sources" class="lesson-section"><h2>延伸閱讀與資料來源</h2><p class="reading-source-note">可查閱官方技術文件加深理解；具體配額、產品介面與版本依實際使用時的官方說明為準。</p><div class="source-links">${lessonSources(c)}<div class="audit-note">${c.review?`本課於 ${esc(c.review.date)} 依對應官方資料進行教學事實查核；操作介面、政策與額度可能更新，正式使用前仍應重新核對。`:`本課尚未完成官方資料查核，內容可能仍需修正；正式使用前請自行對照上方來源。`}<button data-page="audit">查看 ${DATA.lessons.length} 課查核摘要 →</button></div></div></section></div></div><aside class="desktop-toc"><div class="toc-header">本章導覽</div>${tocHtml}<div class="toc-note">學習進度只儲存在此瀏覽器。</div></aside></div><div class="article-actions"><button class="btn btn-outline" data-page="library">← 返回課程地圖</button><button class="btn ${complete(c.id)?'btn-ghost':'btn-primary'}" data-done="${c.id}">${complete(c.id)?'取消完成標記':'我已讀懂這一課 ✓'}</button></div>${lessonPager(prev,next,'bottom')}</article>`;
}
function glossaryResults(){
 const q=state.q.trim().toLowerCase();
 const items=DATA.terms.filter(t=>(state.termGroup==='all'||t.group===state.termGroup)&&(!q||(t.name+' '+t.zh+' '+t.desc+' '+t.use+' '+group(t.group).title).toLowerCase().includes(q))).sort((a,b)=>a.name.localeCompare(b.name,'en'));
 return `<div class="glossary-lead"><strong>${state.termGroup==='all'?'全部單元':esc(group(state.termGroup).title)}</strong><span class="glossary-count">顯示 ${items.length} / ${DATA.terms.length} 個名詞</span></div><p class="glossary-collapsed-note">⌄ 點選任一名詞展開｜預設全部收合，切換分類時也會自動收合。</p><div class="term-accordion-grid">${items.map(t=>termEntry(t)).join('')}${!items.length?'<div class="noresult">目前沒有符合的名詞。請更換搜尋字詞或選擇其他單元。</div>':''}</div>`;}
function glossary(){return `<div class="page-head"><div class="kicker">GLOSSARY · COLLAPSIBLE INDEX</div><h1>全部專有名詞</h1><p class="sub">${DATA.terms.length} 個中英名詞。所有內容預設收合，只保留名稱與一句摘要；點一下才會顯示完整定義、實際情境與迷你圖解。</p></div><label class="searchfield" style="margin:0 0 18px"><span>⌕</span><input id="filter-input" value="${esc(state.q)}" placeholder="搜尋英文、中文、用途，例如 DNS、Port、權限" autocomplete="off" aria-label="搜尋專有名詞" /></label><div class="filterbar" role="group" aria-label="依學習單元篩選名詞"><button class="chip ${state.termGroup==='all'?'active':''}" data-termgroup="all">全部 · ${DATA.terms.length}</button>${DATA.groups.map(g=>`<button class="chip ${state.termGroup===g.id?'active':''}" data-termgroup="${g.id}">單元 ${g.number} · ${DATA.terms.filter(t=>t.group===g.id).length}</button>`).join('')}</div><div id="filter-results">${glossaryResults()}</div><div class="unit-bottom-cta"><span>還想看到這些技術彼此如何串連？</span><button class="btn btn-outline" data-page="units">查看${zhNum(DATA.groups.length)}大單元總覽圖 →</button></div>`;}
function searchResults(){const q=state.q.trim().toLowerCase();const ls=q?DATA.lessons.filter(l=>(l.title+l.takeaway+l.analogy+l.paragraphs.join(' ')+l.extra.map(x=>x.text).join(' ')+l.walkthrough.title+l.walkthrough.steps.map(x=>x.text).join(' ')+group(l.group).title).toLowerCase().includes(q)):DATA.lessons.slice(0,6);const terms=q?DATA.terms.filter(t=>(t.name+t.zh+t.desc+t.use).toLowerCase().includes(q)):DATA.terms.slice(0,6);return `<div class="section-row"><h2>${q?'符合的課程':'熱門課程'}</h2><span class="smallstat">${ls.length} 筆</span></div><div class="cards" style="margin-bottom:30px">${ls.length?ls.map(lessonCard).join(''):'<div class="noresult">找不到對應課程。可以換成比較短的關鍵字。</div>'}</div><div class="section-row"><h2>${q?'符合的名詞':'常見名詞'}</h2><button class="plain-link" data-page="glossary">完整詞典 →</button></div><div class="glossary">${terms.length?terms.map(t=>`<div class="term"><strong>${esc(t.name)} · ${esc(t.zh)}</strong><p>${esc(t.desc)}</p><button class="term-lesson" data-lesson="${t.lesson}">查看第 ${esc(lesson(t.lesson).number)} 課 →</button></div>`).join(''):'<div class="noresult">沒有找到相符的名詞。</div>'}</div>`;}
function search(){return `<div class="page-head"><div class="kicker">SEARCH THE LIBRARY</div><h1>搜尋知識</h1><p class="sub">找一個名詞、主題或當下碰到的問題，快速定位到對應課程。</p></div><label class="searchfield" style="margin-bottom:28px"><span>⌕</span><input id="filter-input" value="${esc(state.q)}" placeholder="試試看：Port、Docker、API Key、Git" autocomplete="off" /></label><div id="filter-results">${searchResults()}</div>`;}
function progress(){return `<div class="page-head"><div class="kicker">YOUR LEARNING JOURNEY</div><h1>我的學習進度</h1><p class="sub">完成進度與收藏記錄在本機瀏覽器，無需登入，也不會自動跨裝置同步。換裝置或網域前請先備份。</p></div><div class="progress-top"><div class="round-card"><div class="donut" style="--pct:${ratio()}%"><div class="donut-inner"><div class="donut-num">${ratio()}%</div><span class="smallstat">完成進度</span></div></div><div style="margin-top:17px;font-size:13px;color:var(--muted)">${state.completed.length} / ${DATA.lessons.length} 堂課已完成</div></div><div class="roadmap">${DATA.groups.map(g=>{const ls=DATA.lessons.filter(l=>l.group===g.id),count=ls.filter(l=>complete(l.id)).length;return `<button data-cat="${g.id}" class="roadmap-row" style="text-align:left"><div class="roadmap-i">${g.number}</div><div style="flex:1"><div class="roadmap-name">${esc(g.title)}</div><div class="roadmap-sub">${count} / ${ls.length} 課完成</div><div class="progress-line" style="margin:6px 0 0;height:5px"><div class="progress-fill" style="width:${Math.round(100*count/ls.length)}%"></div></div></div><span style="color:var(--muted)">→</span></button>`}).join('')}</div></div><div class="two-up"><div class="soft-panel"><h3>★ 我的收藏</h3><p>${state.saved.length?`已收藏 ${state.saved.length} 堂課。`:'還沒有收藏課程。閱讀時按下「收藏這課」即可加入。'}</p><div style="margin-top:13px">${state.saved.map(id=>`<button class="plain-link" data-lesson="${esc(id)}" style="display:block;padding:5px 0">${esc(lesson(id).title)} →</button>`).join('')}</div></div><div class="soft-panel"><h3>本機進度備份</h3><p>進度與收藏只存在這個瀏覽器。換裝置、清除網站資料或變更網域前，請先下載備份，再用匯入功能還原。</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn btn-outline" data-export-progress>下載進度備份</button><button type="button" class="btn btn-outline" data-import-progress>從備份還原</button><input id="progress-file" type="file" accept=".json,application/json" hidden></div><p style="font-size:12px;margin-top:10px">備份檔保留在你的裝置，不會傳到網站伺服器。請只匯入自己信任的備份。</p></div></div>`}

const hasReviewChange = lesson => lesson.review?.changed ?? Boolean(lesson.review?.note);
function auditPage(){
 const changed=DATA.lessons.filter(hasReviewChange).length, sc=REVIEW.scope, pending=DATA.lessons.filter(c=>!c.review).length;
 return `<div class="page-head"><div class="kicker">CONTENT REVIEW · ${esc(REVIEW.date)}</div><h1>教材事實查核</h1><p class="sub">不是只看起來合理：逐章檢查敘述、案例、術語與圖解是否一致，並提供官方來源供你追查。</p></div>
 <section class="audit-intro"><h2>查核範圍與限制</h2><div class="audit-row"><span class="audit-pill">${sc.lessons} 篇逐章閱讀</span><span class="audit-pill">${sc.terms} 個詞條更正</span><span class="audit-pill">${sc.unitDiagrams} 張單元圖＋${sc.lessonDiagrams} 張課程圖</span><span class="audit-pill">${changed} 篇有重點修訂</span>${pending?`<span class="audit-pill">${pending} 篇新課尚待查核</span>`:''}</div>
 <p>概念定義、技術規則與產品限制，依各技術官方文件對照；生活比喻、情境案例與架構建議是教學設計或實務判斷，不能把它們當成已經實際部署驗證的結果。額度、版本、產品介面會變；本次採 ${esc(REVIEW.date)} 查核時點。這是「內容事實查核」，不是網站滲透測試、第三方官方認證或逐行程式資安稽核。</p><p>每章的文獻連結在下方展開即可看到。若你之後修改教材，應同步重新檢查相關章節與術語。</p></section>
 <div class="section-row"><h2>逐章查核與修訂</h2><span class="smallstat">點開查看修訂與來源</span></div>
 ${DATA.lessons.map(c=>`<details class="audit-chapter"><summary><strong>${c.number} · ${esc(c.title)}</strong><span>${!c.review?'尚待查核':hasReviewChange(c)?'已修訂敘述或來源':'概念已核對'}　⌄</span></summary><div class="inside"><p><b>審查結果：</b>${esc(!c.review?'本課尚未進行逐章查核。':c.review.note||'概念與案例已逐節比對，未發現需要實質更正的主要敘述；保留適用範圍與教學比喻的限制。')}</p><div class="source-evidence">${(CHAPTER_SOURCES[c.id]||[]).map(x=>`<a target="_blank" rel="noopener noreferrer" href="${esc(x[1])}">↗ ${esc(x[0])}</a>`).join('')}</div><div style="margin-top:10px"><button class="btn btn-outline" data-lesson="${c.id}">閱讀本課 →</button></div></div></details>`).join('')}
 <section class="audit-snapshot"><h2>還需要持續留意什麼？</h2><p>主要剩餘風險是「時間敏感的服務限額與產品功能」、不同作業系統／軟體版本的差異、以及教學例子無法涵蓋所有資安場景。請把範例當成理解模型，不要把範例命令直接視為正式環境最佳設定。正式應用請另外做測試、安全檢查與資料備份。</p></section>`;
}

function syncUnitLink() {
 const url = new URL(location.href);
 const unitId = state.page === 'unit' ? state.category : null;
 const lessonId=state.page==='reader'?state.chapter:null;
 if (url.searchParams.get('unit') === unitId && url.searchParams.get('lesson')===lessonId) return;
 if(lessonId)url.searchParams.set('lesson',lessonId);else url.searchParams.delete('lesson');
 if (unitId) url.searchParams.set('unit', unitId);
 else url.searchParams.delete('unit');
 history.replaceState(history.state, '', url);
}
function render(){if(!DATA)return;syncUnitLink();document.body.dataset.theme=state.theme;document.documentElement.style.setProperty('--read-font',state.fontSize+'px');nav();const f={home,units,unit:unitPage,library,reader,glossary,progress,search,audit:auditPage}[state.page]||home;document.getElementById('view').innerHTML=f();if(state.page==='home'){document.getElementById('view').insertAdjacentHTML('beforeend',`<section class="audit-home"><div>${reviewBanner()}</div><button class="btn btn-outline" data-page="audit">查看內容查核報告 →</button></section>`)}refreshPalette()}
const composingFilters = new WeakSet();
function filterInput(input) {
 const results = document.getElementById('filter-results');
 if (!results || state.q === input.value) return;
 const renderResults = {library:libraryResults, search:searchResults, glossary:glossaryResults}[state.page];
 if (!renderResults) return;
 state.q = input.value;
 results.innerHTML = renderResults();
}
document.addEventListener('click',e=>{const b=e.target.closest('button,a[data-cat],a[data-lesson]');if(!b)return;if(b.matches('a')){if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;e.preventDefault()}if(b.dataset.page)page(b.dataset.page);else if(b.dataset.cat)setCat(b.dataset.cat);else if(b.dataset.termgroup){state.termGroup=b.dataset.termgroup;render()}else if(b.dataset.unitglossary){state.termGroup=b.dataset.unitglossary;state.page='glossary';state.q='';render();window.scrollTo({top:0,behavior:'instant'})}else if(b.dataset.gototerm){state.page='glossary';state.q=b.dataset.gototerm;state.termGroup='all';render();window.scrollTo({top:0,behavior:'instant'})}else if(b.dataset.lesson)openLesson(b.dataset.lesson);else if(b.dataset.done)toggleDone(b.dataset.done);else if(b.dataset.save)toggleSave(b.dataset.save);else if(b.dataset.quiz){state.quizAnswers[b.dataset.quiz]=Number(b.dataset.answer);render()}else if(b.dataset.theme){setTheme(b.dataset.theme);document.getElementById('palette-panel').classList.add('hidden')}else if(b.dataset.font){state.fontSize=Math.max(14,Math.min(21,state.fontSize+(b.dataset.font==='plus'?1:-1)));persist();render()}});
document.addEventListener('compositionstart', event => {
 if (event.target.id === 'filter-input') composingFilters.add(event.target);
});
document.addEventListener('compositionend', event => {
 if (event.target.id !== 'filter-input') return;
 composingFilters.delete(event.target);
 filterInput(event.target);
});
document.addEventListener('input', event => {
 const input = event.target;
 if (input.id === 'filter-input' && !event.isComposing && !composingFilters.has(input)) filterInput(input);
});
document.addEventListener('toggle',e=>{if(!e.target.matches('details.term-entry')||!e.target.open)return;const scope=e.target.closest('.term-accordion-grid,.unit-terms-top,.unit-more-grid,.terms-in-lesson');if(scope){scope.querySelectorAll('details.term-entry[open]').forEach(el=>{if(el!==e.target)el.open=false})}},true);
document.getElementById('theme-btn').addEventListener('click',()=>{const p=document.getElementById('palette-panel');p.classList.toggle('hidden');document.getElementById('theme-btn').setAttribute('aria-expanded',p.classList.contains('hidden')?'false':'true')});document.getElementById('palette-close').addEventListener('click',()=>document.getElementById('palette-panel').classList.add('hidden'));document.addEventListener('click',e=>{if(!e.target.closest('.theme-wrap'))document.getElementById('palette-panel').classList.add('hidden')});

function exportProgress(){
 const valid=new Set(DATA.lessons.map(x=>x.id));
 const keep=a=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&valid.has(x)))]:[];
 const backup={format:'buildwise-progress',schemaVersion:1,exportedAt:new Date().toISOString(),completed:keep(state.completed),saved:keep(state.saved),theme:state.theme,fontSize:state.fontSize};
 const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob);
 const link=document.createElement('a');link.href=url;link.download='buildwise-progress-'+new Date().toISOString().slice(0,10)+'.json';
 document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function importProgress(file){
 if(!file)return;
 if(file.size>128*1024){alert('備份檔案過大，請確認來源。');return;}
 let data;try{data=JSON.parse(await file.text())}catch{alert('不是有效的 JSON 備份檔。');return;}
 if(!data||data.format!=='buildwise-progress'||data.schemaVersion!==1||!Array.isArray(data.completed)||!Array.isArray(data.saved)){alert('這不是 Buildwise 支援的學習進度備份格式。');return;}
 if(!confirm('匯入會取代目前瀏覽器的完成進度與收藏。確定繼續？'))return;
 const valid=new Set(DATA.lessons.map(x=>x.id)),keep=a=>[...new Set(a.filter(x=>typeof x==='string'&&valid.has(x)))];
 state.completed=keep(data.completed);state.saved=keep(data.saved);
 if(THEMES.some(x=>x.id===data.theme))state.theme=data.theme;
 if(Number.isFinite(data.fontSize))state.fontSize=Math.max(14,Math.min(21,Math.round(data.fontSize)));
 persist();render();alert('進度已匯入目前瀏覽器。');
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-export-progress'))exportProgress();else if(b.hasAttribute('data-import-progress'))document.getElementById('progress-file')?.click()});
document.addEventListener('change',e=>{if(e.target.id==='progress-file'){const f=e.target.files?.[0];importProgress(f).finally(()=>{e.target.value=''})}});

function sanitizeStoredState(){
 const valid=new Set(DATA.lessons.map(x=>x.id));
 const keep=a=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&valid.has(x)))]:[];
 state.completed=keep(state.completed);state.saved=keep(state.saved);
 if(!THEMES.some(x=>x.id===state.theme))state.theme='sand';
 state.fontSize=Number.isFinite(state.fontSize)?Math.max(14,Math.min(21,Math.round(state.fontSize))):16;
}
const ZH_NUM=['零','一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五'];
function zhNum(n){return ZH_NUM[n]||String(n)}
function reviewBanner(){const done=DATA.lessons.filter(c=>c.review).length,total=DATA.lessons.length;
 if(done===total&&REVIEW.scope.lessons===total)return `<strong>內容已完成逐章核對</strong><p>${total} 篇課程已對照官方資料。逐課結果與實作驗證範圍可在查核頁查看。</p>`;
 return `<strong>內容查核進度</strong><p>已逐章核對 ${done} / ${total} 篇課程；新增內容尚待查核，每章皆附官方資料來源。</p>`}
async function fetchContent(file){const res=await fetch('./content/'+file,{cache:'no-cache'});if(!res.ok)throw new Error(file+' HTTP '+res.status);return res.json()}
// 把 public/content/ 的單元檔組回畫面程式使用的資料結構
function assembleContent(manifest,units){
 const groups=[],lessons=[],terms=[];
 UNIT_DIAGRAMS={};LESSON_DIAGRAMS={};MINI_DIAGRAMS={};CORE_TERMS={};TERM_MARKS={};CHAPTER_SOURCES={};GROUP_ICON={};QUIZZES={};
 for(const u of units){const g=u.unit;
  groups.push({id:g.id,number:g.number,title:g.title,desc:g.desc});
  GROUP_ICON[g.id]=g.icon;TERM_MARKS[g.id]=g.termMark;CORE_TERMS[g.id]=g.coreTerms||[];UNIT_DIAGRAMS[g.id]=g.diagram;
  for(const l of u.lessons){const {quiz,diagram,sources,...rest}=l;
   lessons.push({...rest,number:String(lessons.length+1).padStart(2,'0'),group:g.id});QUIZZES[l.id]=quiz;LESSON_DIAGRAMS[l.id]=diagram;CHAPTER_SOURCES[l.id]=sources||[];
  }
  for(const t of u.terms){const {mini,...rest}=t;terms.push({...rest,group:g.id});if(mini)MINI_DIAGRAMS[t.name]=mini}}
 DATA={groups,lessons,terms,meta:{...manifest.site,totalLessons:lessons.length,terms:terms.length}};
 REVIEW=manifest.review;
}
async function boot(){
 try{const manifest=await fetchContent('manifest.json');assembleContent(manifest,await Promise.all(manifest.units.map(fetchContent)))}
 catch(err){console.error(err);document.getElementById('view').innerHTML='<div class="page-head"><h1>教材暫時無法載入</h1><p class="sub">請確認網路連線後重新整理頁面。你的學習進度保存在本機，不會因此遺失。</p></div>';return}
 sanitizeStoredState();
 const route = new URLSearchParams(location.search);
 const lessonId=route.get('lesson');
 if(lessonId && lesson(lessonId)){openLesson(lessonId);return}
 const unitId = route.get('unit');
 if (unitId && group(unitId)) {
  setCat(unitId);
  return;
 }
 render();
}
boot();
