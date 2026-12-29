import {
  NovenaState,
  PrayerMode,
  RosaryColorTheme,
  RosaryLanguage,
  RosaryLayoutType,
  RosaryPartId,
  VariationConfig,
} from '../types/rosary';
import {
  DEFAULT_BEAD_LABELS,
  DEFAULT_THEME_BEAD_COLORS,
  LANGUAGE_PACKS,
} from '../data/rosaryData';
import { BUILT_IN_PROPOSED_PRESET } from '../data/proposedVisualization';

interface ExportPayload {
  layout: RosaryLayoutType;
  language: RosaryLanguage;
  theme: RosaryColorTheme;
  prayerMode: PrayerMode;
  activePart: RosaryPartId;
  variationsConfig: Record<string, VariationConfig>;
  novena: NovenaState;
  documentTitle?: string;
  storageKey?: string;
}

/**
 * Generates a 100% self-contained single HTML file (zero Firebase, zero external scripts)
 * containing all 4 Rosary layouts, all 3 languages (PL/EN/LA), both color themes (24 variations),
 * interactive visual color & letter editor, Rosary & Chaplet of Divine Mercy prayers,
 * free Online/Offline AI TTS narrator, 30-min silence stopwatch, and 54-day Pompeian Novena tracker.
 */
export function buildStandaloneHtml(payload: ExportPayload): string {
  const safeJson = (obj: unknown) =>
    JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
  const safeTitle = (
    payload.documentTitle || 'Rosarium — Różaniec Ilustrowany (Offline HTML)'
  )
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const resolvedStorageKey = payload.storageKey || 'rosarium_standalone_v2';

  return `<!doctype html>
<html lang="${payload.language}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${safeTitle}</title>
<style>
  :root {
    --bg: #f7f4ee; --surface: #ffffff; --surface-2: #efeae0; --border: #ddd5c7;
    --ink: #1c1917; --muted: #6b645c; --accent: #9a6b2f; --accent-ink: #ffffff;
  }
  html.dark {
    --bg: #101217; --surface: #181b22; --surface-2: #222631; --border: #2f3442;
    --ink: #f2ede4; --muted: #a5a096; --accent: #d4a853; --accent-ink: #141210;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; background: var(--bg); color: var(--ink);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    line-height: 1.55;
  }
  h1, h2, h3, .serif { font-family: Georgia, "Times New Roman", serif; }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; }
  header {
    border-bottom: 1px solid var(--border); background: var(--surface);
    padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
  }
  .brand { font-size: 22px; font-weight: 700; letter-spacing: -0.01em; }
  nav { display: flex; gap: 16px; flex-wrap: wrap; }
  nav button {
    background: none; border: none; color: var(--muted); font-size: 14px; font-weight: 600;
    cursor: pointer; padding: 8px 4px; min-height: 44px; border-bottom: 2px solid transparent;
  }
  nav button.active { color: var(--ink); border-bottom-color: var(--accent); }
  main { max-width: 1220px; margin: 0 auto; padding: 16px 14px 88px; }
  @media (min-width: 768px) { main { padding: 24px 24px 64px; } }
  .toolbar {
    display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between;
    padding: 12px; border: 1px solid var(--border); border-radius: 14px; background: var(--surface);
    margin-bottom: 18px;
  }
  .seg { display: inline-flex; gap: 4px; padding: 4px; border-radius: 10px; background: var(--surface-2); max-width: 100%; overflow-x: auto; }
  .seg button {
    border: none; background: transparent; color: var(--muted); font-size: 12px; font-weight: 600;
    padding: 9px 11px; min-height: 40px; border-radius: 7px; cursor: pointer; white-space: nowrap;
  }
  .seg button.active { background: var(--surface); color: var(--ink); box-shadow: 0 1px 2px rgba(0,0,0,.08); }
  .grid-2 { display: grid; grid-template-columns: 1.35fr 1fr; gap: 20px; align-items: start; }
  @media (max-width: 960px) { .grid-2 { grid-template-columns: 1fr; } }
  .panel {
    background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 18px;
  }
  .btn {
    border: 1px solid var(--border); background: var(--surface); color: var(--ink);
    padding: 10px 15px; min-height: 44px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer;
  }
  .btn-primary { background: var(--ink); color: var(--surface); border-color: var(--ink); }
  html.dark .btn-primary { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
  .parts-row { display: flex; flex-wrap: nowrap; overflow-x: auto; gap: 8px; margin-bottom: 18px; padding-bottom: 4px; }
  .parts-row button {
    border: 1px solid var(--border); background: var(--surface); color: var(--muted);
    padding: 10px 14px; min-height: 44px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap;
  }
  .parts-row button.active { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
  .gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
  .gallery-card {
    border: 1px solid var(--border); border-radius: 14px; padding: 14px; cursor: pointer;
    background: var(--surface); text-align: left; color: inherit;
  }
  .gallery-card.active { outline: 2px solid var(--accent); }
  .novena-grid { display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 6px; }
  @media (max-width: 640px) {
    .novena-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; }
    header nav { display: none; }
  }
  .day-cell {
    border: 1px solid var(--border); border-radius: 10px; min-height: 44px; padding: 6px 4px; text-align: center;
    background: var(--surface); color: var(--ink); font-size: 12px; font-weight: 600; cursor: pointer;
  }
  .day-cell.active { outline: 2px solid var(--accent); }
  .day-cell.done { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
  .mobile-nav {
    display: none; position: fixed; bottom: 0; left: 0; right: 0; z-index: 40;
    background: var(--surface); border-top: 1px solid var(--border);
    padding: 6px 6px max(8px, env(safe-area-inset-bottom));
    grid-template-columns: repeat(5, 1fr); gap: 4px;
  }
  @media (max-width: 640px) { .mobile-nav { display: grid; } }
  .mobile-nav button {
    border: none; background: transparent; color: var(--muted); min-height: 44px;
    font-size: 11px; font-weight: 600; border-radius: 8px; cursor: pointer;
  }
  .mobile-nav button.active { color: var(--accent); background: var(--surface-2); }
  input[type="text"], input[type="date"], textarea {
    background: var(--bg); color: var(--ink); border: 1px solid var(--border);
    border-radius: 8px; padding: 8px 10px; font-family: inherit; font-size: 14px;
  }
  .muted { color: var(--muted); font-size: 13px; }
  .row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .space-between { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .timer-display { font-size: 54px; font-weight: 600; letter-spacing: 0.04em; text-align: center; margin: 18px 0; }
  .kbd-box { background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 12px; margin: 12px 0; }
  .kbd-keys { display: flex; flex-wrap: wrap; justify-content: center; gap: 5px; margin-top: 8px; }
  .kbd-key {
    min-width: 34px; min-height: 40px; padding: 4px 7px; border-radius: 8px;
    border: 1px solid var(--border); background: var(--surface); color: var(--ink);
    font-size: 14px; font-weight: 600; cursor: pointer;
  }
  .kbd-key.accent { background: var(--surface-2); border-color: var(--accent); color: var(--ink); }
</style>
</head>
<body>
<div id="app"></div>
<script>
(function(){
  const STORAGE_KEY = ${safeJson(resolvedStorageKey)};
  const PACKS = ${safeJson(LANGUAGE_PACKS)};
  const DEFAULT_COLORS = ${safeJson(DEFAULT_THEME_BEAD_COLORS)};
  const DEFAULT_LABELS = ${safeJson(DEFAULT_BEAD_LABELS)};
  const BUILT_IN_PROPOSED = ${safeJson(BUILT_IN_PROPOSED_PRESET)};
  const INITIAL = ${safeJson(payload)};
  const LAYOUTS = ['linear-decade','circle-decade','circle-full','cross-ten'];
  const LANGS = ['pl','en','la'];
  const THEMES = ['alabaster','nocturnal'];
  const PARTS = ['joyful','silence','luminous','sorrowful','glorious'];

  function makeDefCfg(lang, th){
    return {
      colors: Object.assign({ byBeadId: {} }, DEFAULT_COLORS[th]),
      labels: { byKind: Object.assign({}, DEFAULT_LABELS[lang]), byBeadId: {}, showLetters: true, hiddenBeadIds: {} },
      descriptions: {}
    };
  }
  function getVarId(lay, lang, th){ return lay + '_' + lang + '_' + th; }
  function getCfg(lay, lang, th){
    const id = getVarId(lay, lang, th);
    state.variationsConfig = state.variationsConfig || {};
    if (!state.variationsConfig[id]) state.variationsConfig[id] = makeDefCfg(lang, th);
    const c = state.variationsConfig[id];
    c.colors = c.colors || Object.assign({ byBeadId: {} }, DEFAULT_COLORS[th]);
    c.colors.byBeadId = c.colors.byBeadId || {};
    c.labels = c.labels || { byKind: Object.assign({}, DEFAULT_LABELS[lang]), byBeadId: {}, showLetters: true, hiddenBeadIds: {} };
    c.labels.byBeadId = c.labels.byBeadId || {};
    c.labels.hiddenBeadIds = c.labels.hiddenBeadIds || {};
    c.descriptions = c.descriptions || {};
    return c;
  }

  function loadState(){
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return Object.assign({}, INITIAL, JSON.parse(raw));
    } catch(e){}
    return Object.assign({}, INITIAL);
  }

  const state = loadState();
  state.variationsConfig = state.variationsConfig || {};
  state.prayerMode = state.prayerMode === 'chaplet' ? 'chaplet' : 'rosary';
  state.visualPresetMode = ['default','proposed','personal'].includes(state.visualPresetMode) ? state.visualPresetMode : 'default';
  state.tab = state.tab || 'diagram';
  state.activeIndex = state.activeIndex || 0;
  state.decadeNum = state.decadeNum || 1;
  state.showClosing = false;
  state.invocationCount = 0;
  state.timerSeconds = 1800;
  state.timerRunning = false;
  state.kbdAlpha = state.kbdAlpha || 'gr';
  state.kbdUpper = state.kbdUpper !== false;
  state.kbdTarget = state.kbdTarget || 'selected';
  state.confirmResetAll = false;
  state.localProposal = state.localProposal || null;
  state.ttsPref = state.ttsPref || 'auto';
  state.ttsRate = state.ttsRate || 0.9;
  state.ttsAuto = state.ttsAuto !== false;
  state.ttsSpeaking = false;
  let timerInterval = null;
  let ttsSession = 0;
  let ttsTimer = null;

  function stopTts(){
    ttsSession++;
    if (ttsTimer) { clearTimeout(ttsTimer); ttsTimer = null; }
    state.ttsSpeaking = false;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch(e){}
  }
  function pickVoice(lang, pref){
    if (!window.speechSynthesis) return null;
    const raw = window.speechSynthesis.getVoices() || [];
    const prefixes = lang === 'pl' ? ['pl'] : lang === 'en' ? ['en-gb','en-us','en'] : ['la','it','pl'];
    const rank = (v) => {
      const l = (v.lang || '').toLowerCase().replace('_','-');
      for (let i=0; i<prefixes.length; i++) if (l===prefixes[i] || l.startsWith(prefixes[i]+'-')) return prefixes.length - i;
      return 0;
    };
    const isOnline = (v) => !v.localService || /natural|neural|online|google|siri|enhanced/i.test(v.name || '');
    let pool = raw.filter(v => rank(v) > 0);
    if (!pool.length) pool = raw;
    if (pref === 'online') { const o = pool.filter(isOnline); if (o.length) pool = o; }
    if (pref === 'offline') { const f = pool.filter(v => v.localService); if (f.length) pool = f; }
    pool.sort((a,b) => {
      const rd = rank(b) - rank(a); if (rd) return rd;
      if (pref === 'offline') return (b.localService?1:0) - (a.localService?1:0);
      return (isOnline(b)?1:0) - (isOnline(a)?1:0);
    });
    return pool[0] || null;
  }
  function speakTts(text, onDone){
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
    stopTts();
    const mySess = ++ttsSession;
    state.ttsSpeaking = true;
    const chunks = (String(text||'').replace(/\\s+/g,' ').trim().match(/[^.!?…;]+[.!?…;]*\\s*/g) || [text]).map(s=>s.trim()).filter(Boolean);
    const voice = pickVoice(state.language, state.ttsPref);
    let i = 0;
    function nextChunk(){
      if (mySess !== ttsSession) return;
      if (i >= chunks.length) {
        if (onDone) onDone(mySess);
        else { state.ttsSpeaking = false; render(); }
        return;
      }
      const u = new SpeechSynthesisUtterance(chunks[i++]);
      if (voice) { u.voice = voice; u.lang = voice.lang; }
      else u.lang = state.language === 'pl' ? 'pl-PL' : state.language === 'en' ? 'en-US' : 'it-IT';
      u.rate = state.ttsRate || 0.9;
      u.onend = () => nextChunk();
      u.onerror = () => { if (mySess === ttsSession) { state.ttsSpeaking = false; render(); } };
      try { window.speechSynthesis.speak(u); } catch(e){ state.ttsSpeaking = false; render(); }
    }
    setTimeout(nextChunk, 35);
  }

  function getKbdKeys(alpha, up){
    if(alpha==='pl') return [
      {a:true, k: up?['Ą','Ć','Ę','Ł','Ń','Ó','Ś','Ź','Ż']:['ą','ć','ę','ł','ń','ó','ś','ź','ż']},
      {k: up?['Q','W','E','R','T','Y','U','I','O','P']:['q','w','e','r','t','y','u','i','o','p']},
      {k: up?['A','S','D','F','G','H','J','K','L']:['a','s','d','f','g','h','j','k','l']},
      {k: up?['Z','X','C','V','B','N','M','✝']:['z','x','c','v','b','n','m','✝']}
    ];
    if(alpha==='gr') return [
      {k: up?['Α','Β','Γ','Δ','Ε','Ζ','Η','Θ']:['α','β','γ','δ','ε','ζ','η','θ']},
      {k: up?['Ι','Κ','Λ','Μ','Ν','Ξ','Ο','Π']:['ι','κ','λ','μ','ν','ξ','ο','π']},
      {k: up?['Ρ','Σ','Τ','Υ','Φ','Χ','Ψ','Ω']:['ρ','σ','ς','τ','υ','φ','χ','ψ','ω']},
      {a:true, k:['ΑΩ','ΧΡ','ΙΧ','ΜΡ','ΘΥ','ΙΣ','ΧΣ','☧','✝']}
    ];
    if(alpha==='en') return [
      {k: up?['Q','W','E','R','T','Y','U','I','O','P']:['q','w','e','r','t','y','u','i','o','p']},
      {k: up?['A','S','D','F','G','H','J','K','L']:['a','s','d','f','g','h','j','k','l']},
      {k: up?['Z','X','C','V','B','N','M','✝']:['z','x','c','v','b','n','m','✝']},
      {a:true, k:['1','2','3','4','5','6','7','8','9','0']}
    ];
    return [
      {k: up?['A','B','C','D','E','F','G','H','I']:['a','b','c','d','e','f','g','h','i']},
      {k: up?['K','L','M','N','O','P','Q','R','S']:['k','l','m','n','o','p','q','r','s']},
      {k: up?['T','V','X','Y','Z','J','U','W']:['t','v','x','y','z','j','u','w']},
      {a:true, k: up?['Æ','Œ','☧','✝','I','II','III','IV','V']:['æ','œ','☧','✝','i','ii','iii','iv','v']}
    ];
  }

  function save(){
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        layout: state.layout, language: state.language, theme: state.theme,
        activePart: state.activePart, variationsConfig: state.variationsConfig,
        novena: state.novena
      }));
    } catch(e){}
  }

  function readableInk(hex){
    const c = (hex || '#000000').replace('#','');
    if (c.length !== 6) return '#ffffff';
    const r = parseInt(c.slice(0,2),16)/255, g = parseInt(c.slice(2,4),16)/255, b = parseInt(c.slice(4,6),16)/255;
    const f = x => x <= 0.03928 ? x/12.92 : Math.pow((x+0.055)/1.055,2.4);
    return (0.2126*f(r)+0.7152*f(g)+0.0722*f(b)) > 0.36 ? '#171412' : '#FAF8F5';
  }

  function buildGeo(layout, isMobile){
    const nodes = [];
    if (layout === 'linear-decade') {
      if (isMobile) {
        const cx = 120;
        nodes.push({id:'cross',index:0,kind:'cross',x:cx,y:52,r:22,prayerType:'creed'});
        nodes.push({id:'intro-large',index:1,kind:'large-intro',x:cx,y:132,r:19,prayerType:'our-father-intro'});
        [182,224,266].forEach((y,i)=>nodes.push({id:'intro-small-'+(i+1),index:2+i,kind:'small-intro',x:cx,y,r:15.5,introBeadNumber:i+1,prayerType:'hail-mary-intro'}));
        nodes.push({id:'dec-1-large',index:5,kind:'large-mystery',x:cx,y:332,r:20,decadeIndex:0,prayerType:'mystery-our-father'});
        for(let i=1;i<=10;i++) nodes.push({id:'dec-1-small-'+i,index:5+i,kind:'small-decade',x:cx,y:392+(i-1)*50,r:16.5,decadeIndex:0,beadInDecade:i,prayerType:'hail-mary-decade'});
        return { viewBox:'0 0 240 880', cord:'M 120 52 L 120 842', nodes };
      }
      const cy = 100;
      nodes.push({id:'cross',index:0,kind:'cross',x:68,y:cy,r:24,prayerType:'creed'});
      nodes.push({id:'intro-large',index:1,kind:'large-intro',x:150,y:cy,r:19,prayerType:'our-father-intro'});
      [204,248,292].forEach((x,i)=>nodes.push({id:'intro-small-'+(i+1),index:2+i,kind:'small-intro',x,y:cy,r:15,introBeadNumber:i+1,prayerType:'hail-mary-intro'}));
      nodes.push({id:'dec-1-large',index:5,kind:'large-mystery',x:362,y:cy,r:20,decadeIndex:0,prayerType:'mystery-our-father'});
      for(let i=1;i<=10;i++) nodes.push({id:'dec-1-small-'+i,index:5+i,kind:'small-decade',x:428+(i-1)*58,y:cy,r:16,decadeIndex:0,beadInDecade:i,prayerType:'hail-mary-decade'});
      return { viewBox:'0 0 1010 200', cord:'M 68 100 L 950 100', nodes };
    }
    if (layout === 'circle-decade') {
      const cx = 240, cy = 204, rad = 150, junY = cy + rad;
      let idx = 0;
      nodes.push({id:'cross',index:idx++,kind:'cross',x:cx,y:632,r:24,prayerType:'creed'});
      nodes.push({id:'intro-large',index:idx++,kind:'large-intro',x:cx,y:550,r:20,prayerType:'our-father-intro'});
      [498,454,410].forEach((y,i)=>nodes.push({id:'intro-small-'+(i+1),index:idx++,kind:'small-intro',x:cx,y,r:16,introBeadNumber:i+1,prayerType:'hail-mary-intro'}));
      const ring = [{id:'dec-1-large',kind:'large-mystery',r:21,decadeIndex:0,prayerType:'mystery-our-father'}];
      for(let i=1;i<=10;i++) ring.push({id:'dec-1-small-'+i,kind:'small-decade',r:16.5,decadeIndex:0,beadInDecade:i,prayerType:'hail-mary-decade'});
      const w = ring.map((it,i)=> (it.kind==='large-mystery'||i===ring.length-1)?1.32:1);
      const total = w.reduce((a,b)=>a+b,0);
      let acc = 0;
      ring.forEach((it,i)=>{
        const ang = Math.PI/2 + (acc/total)*Math.PI*2; acc += w[i];
        nodes.push(Object.assign({}, it, { index:idx++, x:cx+Math.cos(ang)*rad, y:cy+Math.sin(ang)*rad }));
      });
      const cord = 'M '+cx+' 632 L '+cx+' '+junY+' M '+(cx+rad)+' '+cy+' A '+rad+' '+rad+' 0 1 0 '+(cx-rad)+' '+cy+' A '+rad+' '+rad+' 0 1 0 '+(cx+rad)+' '+cy;
      return { viewBox:'0 0 480 700', cord, nodes, cx, cy };
    }
    if (layout === 'cross-ten') {
      const cx = 240, cy = 224, rad = 160;
      let idx = 0;
      nodes.push({id:'cross',index:idx++,kind:'cross',x:cx,y:cy+rad,r:23,prayerType:'creed'});
      const crossFlank = 1.45, total = crossFlank * 2 + 9;
      for(let i=1;i<=10;i++){
        const ang = Math.PI/2 + ((crossFlank + (i-1))/total)*Math.PI*2;
        nodes.push({id:'dec-1-small-'+i,index:idx++,kind:'small-decade',x:cx+Math.cos(ang)*rad,y:cy+Math.sin(ang)*rad,r:18.5,decadeIndex:0,beadInDecade:i,prayerType:'hail-mary-decade'});
      }
      const cord = 'M '+(cx+rad)+' '+cy+' A '+rad+' '+rad+' 0 1 0 '+(cx-rad)+' '+cy+' A '+rad+' '+rad+' 0 1 0 '+(cx+rad)+' '+cy;
      return { viewBox:'0 0 480 460', cord, nodes, cx, cy };
    }
    const width = 680, height = 920, cx = 340, cy = 326, rad = 286, junY = cy + rad;
    let idx = 0;
    nodes.push({id:'cross',index:idx++,kind:'cross',x:cx,y:866,r:21,prayerType:'creed'});
    nodes.push({id:'intro-large',index:idx++,kind:'large-intro',x:cx,y:804,r:15,prayerType:'our-father-intro'});
    [762,728,694].forEach((y,i)=>nodes.push({id:'intro-small-'+(i+1),index:idx++,kind:'small-intro',x:cx,y,r:12,introBeadNumber:i+1,prayerType:'hail-mary-intro'}));
    nodes.push({id:'dec-1-large',index:idx++,kind:'large-mystery',x:cx,y:648,r:15.5,decadeIndex:0,prayerType:'mystery-our-father'});
    const ring = [];
    for(let d=0;d<5;d++){
      if(d>0) ring.push({id:'dec-'+(d+1)+'-large',kind:'large-mystery',r:15.2,decadeIndex:d,prayerType:'mystery-our-father'});
      for(let b=1;b<=10;b++) ring.push({id:'dec-'+(d+1)+'-small-'+b,kind:'small-decade',r:11.4,decadeIndex:d,beadInDecade:b,prayerType:'hail-mary-decade'});
    }
    const bottomGap = 1.85;
    const gaps = [];
    for(let i=0;i<ring.length-1;i++) gaps.push((ring[i].kind==='large-mystery'||ring[i+1].kind==='large-mystery')?1.42:1.0);
    const total = bottomGap + gaps.reduce((a,b)=>a+b,0);
    let acc = bottomGap / 2;
    ring.forEach((it,i)=>{
      const ang = Math.PI/2 + (acc/total)*Math.PI*2;
      nodes.push(Object.assign({}, it, { index:idx++, x:cx+Math.cos(ang)*rad, y:cy+Math.sin(ang)*rad }));
      if(i < gaps.length) acc += gaps[i];
    });
    const cord = 'M '+cx+' 866 L '+cx+' '+junY+' M '+(cx+rad)+' '+cy+' A '+rad+' '+rad+' 0 1 0 '+(cx-rad)+' '+cy+' A '+rad+' '+rad+' 0 1 0 '+(cx+rad)+' '+cy;
    return { viewBox:'0 0 '+width+' '+height, cord, nodes, cx, cy };
  }

  function isTransp(v){ return String(v||'').trim().toLowerCase() === 'transparent'; }
  function normalizeHex(raw){
    const c = String(raw||'').trim().replace(/^#/, '');
    if(/^[0-9A-Fa-f]{6}$/.test(c)) return '#'+c.toUpperCase();
    if(/^[0-9A-Fa-f]{3}$/.test(c)) return '#'+c.split('').map(x=>x+x).join('').toUpperCase();
    return null;
  }
  function resolveFill(n, colors){
    if (colors.byBeadId && colors.byBeadId[n.id]) return colors.byBeadId[n.id];
    return n.kind==='cross'?colors.cross:(n.kind.startsWith('large')?colors.large:colors.small);
  }
  function sliceLbl(v){ return Array.from(String(v||'').trim()).slice(0,2).join(''); }
  function resolveLbl(n, labels){
    if (labels.showLetters === false) return '';
    if (labels.hiddenBeadIds && labels.hiddenBeadIds[n.id]) return '';
    if (labels.byBeadId && Object.prototype.hasOwnProperty.call(labels.byBeadId, n.id)) return sliceLbl(labels.byBeadId[n.id]);
    return sliceLbl(labels.byKind[n.kind]);
  }

  function renderSvg(layout, colors, labels, activeIndex, interactive){
    const isMob = interactive && window.innerWidth < 640;
    const geo = buildGeo(layout, isMob);
    const isDark = state.theme === 'nocturnal';
    const accent = isDark ? '#e5c06e' : '#9a6b2f';
    const transpStroke = isDark ? 'rgba(242,237,228,0.7)' : 'rgba(28,25,23,0.62)';
    const maxW = layout==='linear-decade' ? (isMob ? '240px' : '100%') : ((layout==='circle-decade'||layout==='cross-ten') ? '380px' : '500px');
    let s = '<svg viewBox="'+geo.viewBox+'" style="width:100%;height:auto;max-width:'+maxW+';display:block;margin:0 auto">';
    if (!isTransp(colors.cord)) s += '<path d="'+geo.cord+'" fill="none" stroke="'+colors.cord+'" stroke-width="3" />';
    geo.nodes.forEach(n=>{
      const fill = resolveFill(n, colors);
      const tr = isTransp(fill);
      const ink = tr ? (isDark ? '#F2EDE4' : '#1C1917') : readableInk(fill);
      const lbl = resolveLbl(n, labels);
      const isAct = interactive && n.index === activeIndex;
      const clickAttr = interactive ? ' data-bead-idx="'+n.index+'" style="cursor:pointer"' : '';
      s += '<g transform="translate('+n.x.toFixed(1)+','+n.y.toFixed(1)+')"'+clickAttr+'>';
      if(n.kind==='cross'){
        const ah = n.r*1.45, aw = n.r*1.2, bt = n.r*0.58, ht = bt/2, ty = -bt*0.85, by = ty+bt, sy = ah*1.18;
        const cp = 'M '+(-ht)+' '+(-ah)+' H '+ht+' V '+ty+' H '+aw+' V '+by+' H '+ht+' V '+sy+' H '+(-ht)+' V '+by+' H '+(-aw)+' V '+ty+' H '+(-ht)+' Z';
        if(isAct) s += '<circle r="'+(ah+7)+'" fill="none" stroke="'+accent+'" stroke-width="2.5" stroke-dasharray="4 3"/>';
        s += '<path d="'+cp+'" fill="'+(tr?'none':fill)+'" stroke="'+(isAct?accent:(tr?transpStroke:'rgba(0,0,0,0.22)'))+'" stroke-width="'+(isAct?2.2:(tr?1.8:1.1))+'"/>';
        if(lbl) s += '<text x="0" y="'+(-bt*0.34)+'" text-anchor="middle" dominant-baseline="central" font-size="'+Math.max(10,n.r*0.55)+'" font-weight="700" fill="'+ink+'">'+lbl+'</text>';
      } else {
        if(isAct) s += '<circle r="'+(n.r+5)+'" fill="none" stroke="'+accent+'" stroke-width="2.4"/>';
        s += '<circle r="'+n.r+'" fill="'+(tr?'none':fill)+'" stroke="'+(isAct?accent:(tr?transpStroke:'rgba(0,0,0,0.22)'))+'" stroke-width="'+(isAct?2.1:(tr?1.8:1.1))+'"/>';
        if(lbl) s += '<text x="0" y="0.5" text-anchor="middle" dominant-baseline="central" font-size="'+Math.max(9,n.r*0.76)+'" font-weight="700" fill="'+ink+'">'+lbl+'</text>';
      }
      s += '</g>';
    });
    s += '</svg>';
    return s;
  }

  function renderLegend(layout, lang, th, colors, labels, compact){
    const lp = PACKS[lang];
    const kinds = layout === 'cross-ten' ? ['cross','small-decade'] : ['cross','large-intro','small-intro','large-mystery','small-decade'];
    const isDark = th === 'nocturnal';
    const transpStroke = isDark ? 'rgba(242,237,228,0.68)' : 'rgba(28,25,23,0.62)';
    const lGeo = buildGeo(layout, false);
    const items = kinds.map(k=>{
      const seen = {};
      const swatches = [];
      lGeo.nodes.forEach(n=>{
        if (n.kind !== k) return;
        const fill = resolveFill(n, colors);
        const ch = resolveLbl(n, labels);
        const key = String(fill).toLowerCase() + '|' + ch;
        if (!seen[key]) { seen[key] = true; swatches.push({ fill, ch }); }
      });
      const multi = swatches.length > 1;
      const dim = compact ? (multi ? 14 : 18) : (multi ? 19 : 24);
      const swHtml = swatches.map(sw=>{
        const tr = isTransp(sw.fill);
        const ink = tr ? (isDark ? '#F2EDE4' : '#1C1917') : readableInk(sw.fill);
        if (k === 'cross') {
          return '<svg width="'+dim+'" height="'+dim+'" viewBox="-20 -22 40 46" style="flex-shrink:0"><path d="M -4.2 -19 H 4.2 V -7.2 H 15.5 V 1.2 H 4.2 V 21 H -4.2 V 1.2 H -15.5 V -7.2 H -4.2 Z" fill="'+(tr?'none':sw.fill)+'" stroke="'+(tr?transpStroke:'rgba(120,113,108,0.45)')+'" stroke-width="'+(tr?2:1.2)+'"/>'+(sw.ch?'<text x="0" y="-3" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="700" fill="'+ink+'">'+escHtml(sw.ch)+'</text>':'')+'</svg>';
        }
        const r = k.startsWith('large') ? (compact?10:11.5) : (compact?8.5:9.5);
        return '<svg width="'+dim+'" height="'+dim+'" viewBox="-14 -14 28 28" style="flex-shrink:0"><circle cx="0" cy="0" r="'+r+'" fill="'+(tr?'none':sw.fill)+'" stroke="'+(tr?transpStroke:'rgba(120,113,108,0.45)')+'" stroke-width="'+(tr?1.8:1.1)+'"/>'+(sw.ch?'<text x="0" y="0.5" text-anchor="middle" dominant-baseline="central" font-size="'+(compact?8.5:9.5)+'" font-weight="700" fill="'+ink+'">'+escHtml(sw.ch)+'</text>':'')+'</svg>';
      }).join('');
      const txt = state.prayerMode==='chaplet' ? lp.chaplet.beadKinds[k] : lp.beadKinds[k];
      return '<span style="display:inline-flex;align-items:center;gap:5px;font-size:'+(compact?11:12)+'px"><span style="display:inline-flex;align-items:center;gap:2px;flex-wrap:wrap">'+swHtml+'</span><span>'+escHtml(txt)+'</span></span>';
    }).join('');
    return '<div style="margin-top:'+(compact?6:14)+'px;padding:'+(compact?'7px 8px':'10px 12px')+';border:1px solid var(--border);border-radius:10px;background:var(--bg)"><div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--muted);margin-bottom:6px">'+escHtml(lp.controls.legendTitle)+'</div><div style="display:flex;flex-wrap:wrap;gap:'+(compact?'6px 10px':'8px 14px')+'">'+items+'</div></div>';
  }

  function fmtTime(sec){
    const m = Math.floor(sec/60), s = sec%60;
    return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
  }

  function beep(){
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = 528;
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 1.4);
    } catch(e){}
  }

  function escHtml(s){
    return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function render(){
    document.documentElement.classList.toggle('dark', state.theme === 'nocturnal');
    const p = PACKS[state.language];
    const geo = buildGeo(state.layout);
    if (state.activeIndex >= geo.nodes.length) state.activeIndex = 0;
    const node = geo.nodes[state.activeIndex];
    const curCfg = getCfg(state.layout, state.language, state.theme);
    const activePropTop = state.localProposal || BUILT_IN_PROPOSED;
    const curVarIdTop = getVarId(state.layout, state.language, state.theme);
    const displayCfg = state.visualPresetMode === 'default'
      ? makeDefCfg(state.language, state.theme)
      : (state.visualPresetMode === 'proposed' && activePropTop && activePropTop.variationsConfig && activePropTop.variationsConfig[curVarIdTop])
        ? activePropTop.variationsConfig[curVarIdTop]
        : curCfg;
    const curColors = state.tab === 'editor' ? curCfg.colors : displayCfg.colors;
    const curLabels = state.tab === 'editor' ? curCfg.labels : displayCfg.labels;
    const curDescs = state.tab === 'editor' ? curCfg.descriptions : (displayCfg.descriptions || {});
    const varNum = LAYOUTS.indexOf(state.layout)*6 + LANGS.indexOf(state.language)*2 + THEMES.indexOf(state.theme) + 1;
    const isPetition = state.novena.currentDay <= 27;
    const closingTitle = isPetition ? p.prayerTexts.pompeianPetitionTitle : p.prayerTexts.pompeianThanksgivingTitle;
    const closingBody = isPetition ? p.prayerTexts.pompeianPetitionText : p.prayerTexts.pompeianThanksgivingText;

    let bodyHtml = '';
    let activeSpokenText = '';
    if (state.tab === 'diagram' || state.tab === 'editor') {
      if (state.prayerMode === 'rosary' && state.activePart === 'silence' && state.tab === 'diagram') {
        bodyHtml = '<div class="panel" style="max-width:680px;margin:0 auto;text-align:center">'
          + '<h2 class="serif" style="margin-top:0;font-size:30px">'+p.silence.title+'</h2>'
          + '<p class="muted">'+p.silence.guidance+'</p>'
          + '<div class="timer-display mono">'+fmtTime(state.timerSeconds)+'</div>'
          + '<div class="row" style="justify-content:center;margin-bottom:18px">'
          + '<button class="btn btn-primary" id="btn-timer-toggle">'+(state.timerRunning?p.silence.pause:(state.timerSeconds<1800?p.silence.resume:p.silence.start))+'</button>'
          + '<button class="btn" id="btn-timer-reset">'+p.silence.reset+'</button>'
          + '<button class="btn" id="btn-mark-part">'+p.controls.markPartDone+'</button>'
          + '</div>'
          + '<div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border)">'
          + '<div style="position:relative;width:100%;padding-bottom:56.25%;border-radius:12px;overflow:hidden;border:1px solid var(--border);background:#000">'
          + '<iframe src="https://www.youtube.com/embed/Orc7lHFSqNY?rel=0" title="YouTube" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>'
          + '</div></div></div>';
      } else {
        const mysteryIdx = state.layout === 'circle-full' ? (node.decadeIndex || 0) : (state.decadeNum - 1);
        const partKey = state.activePart === 'silence' ? 'joyful' : state.activePart;
        const mys = state.prayerMode === 'chaplet'
          ? (p.chaplet.decades[mysteryIdx] || p.chaplet.decades[0])
          : (p.mysteries[partKey][mysteryIdx] || p.mysteries.joyful[0]);
        let prayerHeading = p.prayerTitles.hailMaryDecade, prayerText = p.prayerTexts.hailMary;
        if (state.prayerMode === 'chaplet') {
          if (node.prayerType === 'creed') {
            if (state.layout === 'cross-ten') {
              prayerHeading = p.chaplet.titles.crossCompact;
              prayerText = p.prayerTexts.signOfCross + ' ' + p.chaplet.texts.eternalFather;
            } else {
              prayerHeading = p.chaplet.titles.cross;
              prayerText = p.prayerTexts.signOfCross + ' ' + p.chaplet.texts.opening;
            }
          } else if (node.prayerType === 'our-father-intro') {
            prayerHeading = p.chaplet.titles.ourFatherIntro;
            prayerText = p.prayerTexts.ourFather;
          } else if (node.prayerType === 'hail-mary-intro') {
            const iIdx = Math.min(2, Math.max(0, (node.introBeadNumber||1)-1));
            prayerHeading = p.chaplet.titles.smallIntro[iIdx];
            prayerText = [p.prayerTexts.hailMary, p.prayerTexts.creed, p.chaplet.texts.bloodAndWater][iIdx];
          } else if (node.prayerType === 'mystery-our-father') {
            prayerHeading = p.chaplet.titles.eternalFather;
            prayerText = p.chaplet.texts.eternalFather;
          } else {
            prayerHeading = p.chaplet.titles.sorrowfulPassion;
            prayerText = p.chaplet.texts.sorrowfulPassion;
          }
        } else {
          if (node.prayerType === 'creed') { prayerHeading = p.prayerTitles.creed; prayerText = p.prayerTexts.signOfCross + ' ' + p.prayerTexts.salveRegina + ' ' + p.prayerTexts.creed; }
          else if (node.prayerType === 'our-father-intro') { prayerHeading = p.prayerTitles.ourFatherIntro; prayerText = p.prayerTexts.ourFather; }
          else if (node.prayerType === 'hail-mary-intro') { prayerHeading = p.prayerTitles.hailMaryIntro[(node.introBeadNumber||1)-1]; prayerText = p.prayerTexts.hailMary; }
          else if (node.prayerType === 'mystery-our-father') { prayerHeading = p.prayerTitles.mysteryOurFather; prayerText = p.prayerTexts.gloryBe + ' ' + p.prayerTexts.fatima + ' — ' + p.prayerTexts.ourFather; }
        }

        const customDesc = curDescs[node.id] || {};
        const shownHeading = (customDesc.title && customDesc.title.trim()) ? customDesc.title.trim() : prayerHeading;
        const shownText = (customDesc.text && customDesc.text.trim()) ? customDesc.text.trim() : prayerText;
        activeSpokenText = state.showClosing
          ? (state.prayerMode === 'chaplet'
              ? p.chaplet.texts.holyGod + ' ' + p.chaplet.texts.holyGod + ' ' + p.chaplet.texts.holyGod + ' ' + p.chaplet.texts.closingOptional + ' ' + p.chaplet.texts.jesusITrust
              : p.prayerTexts.subTuum + ' ' + closingBody + ' ' + p.prayerTexts.tripleInvocationText)
          : shownText;

        const selFill = resolveFill(node, curColors);
        const selHidden = Boolean(curLabels.hiddenBeadIds && curLabels.hiddenBeadIds[node.id]);
        const activeProp = state.localProposal || BUILT_IN_PROPOSED;
        const curVarId = getVarId(state.layout, state.language, state.theme);
        const hasPropForCur = Boolean(activeProp && activeProp.variationsConfig && activeProp.variationsConfig[curVarId]);
        const rightCol = state.tab === 'editor'
          ? '<div class="panel"><div class="space-between" style="margin-bottom:8px"><h3 class="serif" style="margin:0">'+p.editor.title+'</h3><div class="row">'
            + '<button class="btn" id="btn-reset-variant">'+p.presets.restoreVariantDefault+'</button>'
            + '<button class="btn'+(hasPropForCur?' btn-primary':'')+'" id="btn-prop-variant" title="'+(hasPropForCur?p.presets.restoreVariantProposed:p.presets.openProposedHint)+'">'+p.presets.restoreVariantProposed+'</button>'
            + '</div></div>'
            + '<p class="muted" style="margin-top:0">'+p.editor.variantScopeLabel+' #'+String(varNum).padStart(2,'0')+' / 24 · '+p.layouts[state.layout].short+' · '+p.langName+' · '+p.themes[state.theme].short+'</p>'
            + '<p style="font-weight:600;margin-bottom:6px">'+p.editor.selectedBeadHeading+' (#'+(node.index+1)+' · '+p.beadKinds[node.kind]+')</p>'
            + '<div class="row" style="margin-bottom:10px">'
            + '<input type="color" id="single-col" value="'+(isTransp(selFill)?'#c6923a':selFill)+'"/>'
            + '<input type="text" id="single-col-hex" maxlength="7" placeholder="#C6923A" value="'+(isTransp(selFill)?'':selFill.toUpperCase())+'" class="mono" style="width:94px;text-transform:uppercase"/>'
            + '<button class="btn" id="single-col-transp">'+p.editor.transparentLabel+'</button>'
            + '<button class="btn" id="single-col-reset">'+p.editor.useGroupColor+'</button>'
            + '</div>'
            + '<div class="row" style="margin-bottom:10px">'
            + '<input type="text" maxlength="2" id="single-lbl" placeholder="'+escHtml(curLabels.byKind[node.kind]||'')+'" value="'+escHtml(selHidden?'':(curLabels.byBeadId[node.id]||''))+'" style="width:76px;text-align:center"/>'
            + '<button class="btn" id="single-lbl-hide">'+(selHidden?'✓ ':'')+p.editor.noLetterSingle+'</button>'
            + '</div>'
            + '<div style="display:grid;gap:6px;margin-bottom:12px">'
            + '<input type="text" id="single-desc-title" placeholder="'+escHtml(prayerHeading)+'" value="'+escHtml(customDesc.title||'')+'" style="width:100%"/>'
            + '<textarea id="single-desc-text" rows="2" placeholder="'+escHtml(p.editor.selectedBeadDescPlaceholder)+'" style="width:100%">'+escHtml(customDesc.text||'')+'</textarea>'
            + '</div>'
            + '<div class="kbd-box">'
            + '<div class="space-between" style="margin-bottom:8px"><strong style="font-size:13px">'+p.editor.keyboardTitle+'</strong>'
            + '<select id="kbd-target" style="padding:5px 8px;border-radius:6px;border:1px solid var(--border);background:var(--surface);color:var(--ink);font-size:12px">'
            + '<option value="selected"'+(state.kbdTarget==='selected'?' selected':'')+'>'+p.editor.keyboardTargetSelected+' (#'+(node.index+1)+')</option>'
            + ['cross','large-intro','small-intro','large-mystery','small-decade'].map(k=>'<option value="kind:'+k+'"'+(state.kbdTarget==='kind:'+k?' selected':'')+'>'+p.beadKinds[k]+'</option>').join('')
            + '</select></div>'
            + '<div class="seg" style="width:100%;justify-content:space-between;margin-bottom:8px">'
            + ['pl','gr','en','la'].map(a=>'<button data-kbd-alpha="'+a+'" class="'+(state.kbdAlpha===a?'active':'')+'">'+p.editor.keyboardAlphabets[a]+'</button>').join('')
            + '</div>'
            + getKbdKeys(state.kbdAlpha, state.kbdUpper).map(r=>'<div class="kbd-keys">'+r.k.map(ch=>'<button class="kbd-key'+(r.a?' accent':'')+'" data-kbd-ch="'+ch+'">'+ch+'</button>').join('')+'</div>').join('')
            + '<div class="row" style="margin-top:10px">'
            + '<button class="btn" id="kbd-case">'+(state.kbdUpper?p.editor.keyboardCaseUpper:p.editor.keyboardCaseLower)+'</button>'
            + '<button class="btn" id="kbd-bs">⌫</button>'
            + '<button class="btn" id="kbd-clr">'+p.editor.keyboardClear+'</button>'
            + '<button class="btn btn-primary" id="kbd-next">'+p.editor.keyboardNextElement+' →</button>'
            + '</div></div>'
            + '<hr style="border:none;border-top:1px solid var(--border);margin:14px 0"/>'
            + '<div style="display:grid;gap:8px;margin-bottom:12px">'
            + [['cross',p.editor.crossColor,'#8b5e2a'],['large',p.editor.largeBeadColor,'#1e3a6d'],['small',p.editor.smallBeadColor,'#e5ddd0'],['cord',p.editor.cordColor,'#9c8d79']].map(([k,lbl,def])=>
                '<div class="space-between"><span class="muted">'+lbl+'</span><div class="row">'
                +'<input type="text" id="col-hex-'+k+'" maxlength="7" placeholder="#RRGGBB" value="'+(isTransp(curColors[k])?'':curColors[k].toUpperCase())+'" class="mono" style="width:90px;text-transform:uppercase"/>'
                +'<input type="color" id="col-'+k+'" value="'+(isTransp(curColors[k])?def:curColors[k])+'"/>'
                +'</div></div>'
              ).join('')
            + '</div><hr style="border:none;border-top:1px solid var(--border);margin:14px 0"/>'
            + '<div class="space-between" style="margin-bottom:8px"><strong>'+p.editor.labelsByKindHeading+'</strong><button class="btn" id="btn-toggle-all-lbl">'+(curLabels.showLetters===false?p.editor.showLettersAll:p.editor.noLettersAll)+'</button></div>'
            + (state.layout==='cross-ten'?['cross','small-decade']:['cross','large-intro','small-intro','large-mystery','small-decade']).map(k=>
                '<div class="space-between" style="margin-bottom:6px"><span class="muted">'+p.beadKinds[k]+'</span>'
                +'<input type="text" maxlength="2" data-kind-lbl="'+k+'" value="'+escHtml(curLabels.byKind[k]||'')+'" style="width:54px;text-align:center"/></div>'
              ).join('')
            + '<hr style="border:none;border-top:1px solid var(--border);margin:14px 0"/>'
            + '<div class="row">'
            + '<button class="btn btn-primary" id="btn-export-json">'+p.presets.exportAllJson+'</button>'
            + '<label class="btn" style="display:inline-flex;align-items:center">'+p.presets.importJson+'<input type="file" id="inp-import-json" accept=".json,application/json" style="display:none"/></label>'
            + '<button class="btn" id="btn-reset-all-req">'+p.presets.resetAllDefaults+'</button>'
            + '</div>'
            + (state.confirmResetAll ? '<div style="margin-top:10px;padding:10px;border:1px solid var(--border);border-radius:10px"><p class="muted" style="margin-top:0">'+p.presets.resetAllConfirmTitle+'</p><div class="row"><button class="btn btn-primary" id="btn-reset-all-yes">'+p.presets.resetAllConfirmYes+'</button><button class="btn" id="btn-reset-all-no">'+p.presets.resetAllConfirmCancel+'</button></div></div>' : '')
            + '</div>'
          : '<div class="panel">'
            + '<div class="row" style="justify-content:space-between;padding:8px 10px;border:1px solid var(--border);border-radius:10px;margin-bottom:14px;background:var(--bg)">'
            + '<div class="row">'
            + '<button class="btn btn-primary" id="btn-tts-toggle">'+(state.ttsSpeaking?p.tts.stop:p.tts.play)+'</button>'
            + '<span class="muted" style="font-size:12px">'+p.tts.title+'</span>'
            + '</div>'
            + '<div class="seg">'
            + [['auto',p.tts.modeAuto],['online',p.tts.modeOnline],['offline',p.tts.modeOffline]].map(([k,l])=>'<button data-tts-pref="'+k+'" class="'+(state.ttsPref===k?'active':'')+'">'+l+'</button>').join('')
            + '</div></div>'
            + (state.showClosing
              ? (state.prayerMode === 'chaplet'
                ? '<div class="space-between"><h3 class="serif" style="margin:0">'+p.chaplet.titles.closingTitle+'</h3><button class="btn" id="btn-toggle-closing">'+p.controls.backToBeads+'</button></div>'
                  + '<p class="serif" style="font-size:18px">3× „'+p.chaplet.texts.holyGod+'”</p>'
                  + '<p class="muted">'+p.chaplet.texts.closingOptional+'</p>'
                  + '<p class="serif" style="font-size:19px">3× „'+p.chaplet.texts.jesusITrust+'”</p>'
                : '<div class="space-between"><h3 class="serif" style="margin:0">'+closingTitle+'</h3><button class="btn" id="btn-toggle-closing">'+p.controls.backToBeads+'</button></div>'
                  + '<p class="muted" style="margin:8px 0">'+p.novena.dayLabel+' '+state.novena.currentDay+' '+p.novena.ofDays+'</p>'
                  + '<p>'+p.prayerTexts.subTuum+'</p><p><strong>'+closingBody+'</strong></p>'
                  + '<p class="serif" style="font-size:19px">3× '+p.prayerTexts.tripleInvocationText+'</p>'
                  + '<button class="btn btn-primary" id="btn-mark-part">'+p.controls.markPartDone+'</button>')
              : '<div class="space-between"><span class="muted">'+(state.prayerMode==='chaplet'?p.chaplet.name:p.parts[partKey].name)+' · '+(mysteryIdx+1)+' / 5</span>'
                + '<button class="btn" id="btn-toggle-closing">'+(state.prayerMode==='chaplet'?p.chaplet.titles.closingButton:p.controls.openClosingPrayer)+'</button></div>'
                + '<h2 class="serif" style="margin:8px 0 4px">'+mys.number+'. '+mys.title+'</h2>'
                + '<p class="muted" style="margin-top:0">'+mys.scripture+' · '+mys.fruit+'</p>'
                + '<p style="font-style:italic">'+mys.reflection+'</p>'
                + '<hr style="border:none;border-top:1px solid var(--border);margin:14px 0"/>'
                + '<p class="muted" style="margin-bottom:4px">'+escHtml(shownHeading)+' ('+p.controls.beadProgress+' '+(state.activeIndex+1)+' / '+geo.nodes.length+')</p>'
                + '<p style="font-size:15px;white-space:pre-line">'+escHtml(shownText)+'</p>'
                + '<div class="row" style="margin-top:14px">'
                + '<button class="btn" id="btn-prev">'+p.controls.prevBead+'</button>'
                + '<button class="btn btn-primary" id="btn-next">'+p.controls.nextBead+'</button>'
                + (state.prayerMode === 'rosary' ? '<button class="btn" id="btn-mark-part">'+p.controls.markPartDone+'</button>' : '')
                + '</div>'
            ) + '</div>';

        const vModeLabels = state.language==='pl' ? [['default','Domyślna'],['proposed','Propozycja'],['personal','Osobista']]
          : state.language==='la' ? [['default','Pristina'],['proposed','Proposita'],['personal','Propria']]
          : [['default','Default'],['proposed','Proposed'],['personal','Personal']];
        bodyHtml = '<div class="grid-2">'
          + '<div class="panel">'
          + '<div class="space-between" style="margin-bottom:12px"><strong>'+p.layouts[state.layout].title+'</strong>'
          + '<div class="row">'
          + '<div class="seg">'+vModeLabels.map(([id,lbl])=>'<button data-vmode="'+id+'" class="'+(state.visualPresetMode===id?'active':'')+'">'+lbl+'</button>').join('')+'</div>'
          + (state.layout !== 'circle-full'
            ? '<div class="seg">'+[1,2,3,4,5].map(n=>'<button data-dec="'+n+'" class="'+(state.decadeNum===n?'active':'')+'">'+n+'</button>').join('')+'</div>'
            : '')
          + '</div>'
          + '</div>'
          + renderSvg(state.layout, curColors, curLabels, state.activeIndex, true)
          + '<p class="muted" style="text-align:center;margin-top:12px">'+p.controls.clickBeadHint+'</p>'
          + renderLegend(state.layout, state.language, state.theme, curColors, curLabels, false)
          + '</div>' + rightCol + '</div>'
          + '<div class="panel" style="margin-top:18px"><div class="space-between">'
          + '<div style="max-width:660px"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--accent)">'+p.order.eyebrow+'</div>'
          + '<h3 class="serif" style="margin:4px 0 6px;font-size:22px">'+p.order.title+'</h3>'
          + '<p class="muted" style="margin:0">'+p.order.description+'</p></div>'
          + '<div class="row">'
          + '<a class="btn btn-primary" style="text-decoration:none" href="tel:+48502115374">+48 502 115 374</a>'
          + '<a class="btn" style="text-decoration:none" href="mailto:deejaykey365@gmail.com?subject='+encodeURIComponent(p.order.emailSubject)+'">deejaykey365@gmail.com</a>'
          + '</div></div></div>';
      }
    } else if (state.tab === 'gallery') {
      const activeProp = state.localProposal || BUILT_IN_PROPOSED;
      let cards = '';
      let num = 1;
      LAYOUTS.forEach(lay => LANGS.forEach(lang => THEMES.forEach(th => {
        const isCur = state.layout===lay && state.language===lang && state.theme===th;
        const vId = getVarId(lay, lang, th);
        const vCfg = state.visualPresetMode === 'default'
          ? makeDefCfg(lang, th)
          : (state.visualPresetMode === 'proposed' && activeProp && activeProp.variationsConfig && activeProp.variationsConfig[vId])
            ? activeProp.variationsConfig[vId]
            : getCfg(lay, lang, th);
        const hasPropForVar = Boolean(activeProp && activeProp.variationsConfig && activeProp.variationsConfig[vId]);
        cards += '<div class="gallery-card '+(isCur?'active':'')+'" style="cursor:default">'
          + '<div data-var="'+lay+'|'+lang+'|'+th+'" style="cursor:pointer">'
          + '<div class="space-between" style="margin-bottom:8px"><span class="mono muted">#'+num+'</span><span class="muted">'+PACKS[lang].langShort+' · '+PACKS[lang].themes[th].short+'</span></div>'
          + '<div style="background:'+(th==='nocturnal'?'#101217':'#f7f4ee')+';padding:10px;border-radius:8px;margin-bottom:8px">'+renderSvg(lay, vCfg.colors, vCfg.labels, -1, false)+'</div>'
          + '<strong style="font-size:13px;display:block;margin-bottom:4px">'+PACKS[lang].layouts[lay].short+'</strong>'
          + renderLegend(lay, lang, th, vCfg.colors, vCfg.labels, true)
          + '</div>'
          + '<div class="row" style="padding-top:8px;border-top:1px solid var(--border);gap:6px">'
          + '<button class="btn" style="padding:6px 9px;font-size:12px" data-reset-var="'+vId+'">'+p.presets.restoreVariantDefault+'</button>'
          + '<button class="btn'+(hasPropForVar?' btn-primary':'')+'" style="padding:6px 9px;font-size:12px" data-prop-var="'+vId+'" title="'+(hasPropForVar?p.presets.restoreVariantProposed:p.presets.openProposedHint)+'">'+p.presets.restoreVariantProposed+'</button>'
          + '</div>'
          + '</div>';
        num++;
      })));
      const vModeLabelsG = state.language==='pl' ? [['default','Domyślna'],['proposed','Propozycja'],['personal','Osobista']]
        : state.language==='la' ? [['default','Pristina'],['proposed','Proposita'],['personal','Propria']]
        : [['default','Default'],['proposed','Proposed'],['personal','Personal']];
      bodyHtml = '<div class="space-between" style="margin-bottom:12px"><div><h2 class="serif" style="margin:0">'+p.gallery.title+'</h2><p class="muted" style="margin:4px 0 0">'+p.gallery.subtitle+'</p></div>'
        + '<div class="row"><div class="seg">'+vModeLabelsG.map(([id,lbl])=>'<button data-vmode="'+id+'" class="'+(state.visualPresetMode===id?'active':'')+'">'+lbl+'</button>').join('')+'</div>'
        + '<button class="btn btn-primary" id="btn-prop-all">'+(state.language==='pl'?'Propozycje':(state.language==='la'?'Proposita':'Proposed'))+'</button>'
        + '<button class="btn" id="btn-export-json">'+p.presets.exportAllJson+'</button>'
        + '<label class="btn" style="display:inline-flex;align-items:center">'+p.presets.importJson+'<input type="file" id="inp-import-json" accept=".json,application/json" style="display:none"/></label>'
        + '<button class="btn" id="btn-reset-all-req">'+p.presets.resetAllDefaults+'</button></div></div>'
        + (state.confirmResetAll ? '<div class="panel" style="margin-bottom:14px"><p style="margin-top:0">'+p.presets.resetAllConfirmTitle+'</p><div class="row"><button class="btn btn-primary" id="btn-reset-all-yes">'+p.presets.resetAllConfirmYes+'</button><button class="btn" id="btn-reset-all-no">'+p.presets.resetAllConfirmCancel+'</button></div></div>' : '')
        + '<div class="gallery-grid">'+cards+'</div>';
    } else if (state.tab === 'novena') {
      const doneForDay = state.novena.completedPartsByDay[state.novena.currentDay] || [];
      bodyHtml = '<div class="grid-2">'
        + '<div class="panel"><h2 class="serif" style="margin-top:0">'+p.novena.title+'</h2>'
        + '<p><strong>'+p.novena.dayLabel+' '+state.novena.currentDay+' '+p.novena.ofDays+'</strong> · '+(isPetition?p.novena.petitionPhase:p.novena.thanksgivingPhase)+' · '+p.novena.daysRemainingTotal+': '+(54 - state.novena.currentDay)+'</p>'
        + '<div class="row" style="margin:12px 0">'
        + '<button class="btn" id="btn-day-prev">'+p.novena.prevDay+'</button>'
        + '<button class="btn btn-primary" id="btn-day-next">'+p.novena.nextDay+'</button>'
        + '<button class="btn" id="btn-day-done">'+(state.novena.completedDays.includes(state.novena.currentDay)?p.novena.dayCompleted:p.novena.completeDay)+'</button>'
        + '</div>'
        + '<p style="font-weight:600;margin-top:16px">'+p.novena.petitionRange+'</p>'
        + '<div class="novena-grid">'+Array.from({length:27},(_,i)=>i+1).map(d=>'<button class="day-cell '+(d===state.novena.currentDay?'active ':'')+(state.novena.completedDays.includes(d)?'done':'')+'" data-day="'+d+'">'+d+'</button>').join('')+'</div>'
        + '<p style="font-weight:600;margin-top:16px">'+p.novena.thanksgivingRange+'</p>'
        + '<div class="novena-grid">'+Array.from({length:27},(_,i)=>i+28).map(d=>'<button class="day-cell '+(d===state.novena.currentDay?'active ':'')+(state.novena.completedDays.includes(d)?'done':'')+'" data-day="'+d+'">'+d+'</button>').join('')+'</div>'
        + '</div>'
        + '<div class="panel"><h3 class="serif" style="margin-top:0">'+closingTitle+'</h3>'
        + '<p class="muted">'+p.novena.autoPhaseNote+'</p>'
        + '<p>'+p.prayerTexts.subTuum+'</p><p><strong>'+closingBody+'</strong></p>'
        + '<p class="serif" style="font-size:19px">3× '+p.prayerTexts.tripleInvocationText+'</p>'
        + '<hr style="border:none;border-top:1px solid var(--border);margin:14px 0"/>'
        + '<p style="font-weight:600">'+p.novena.dailyPartsTitle+'</p>'
        + PARTS.map(pt=>'<div class="space-between" style="margin-bottom:6px"><span>'+(doneForDay.includes(pt)?'✓ ':'○ ')+p.parts[pt].name+'</span><button class="btn" data-toggle-part="'+pt+'">'+p.parts[pt].short+'</button></div>').join('')
        + '</div></div>';
    }

    document.getElementById('app').innerHTML =
      '<header>'
      + '<div class="brand serif">Rosarium</div>'
      + '<nav>'
      + ['diagram','editor','gallery','novena'].map(t=>'<button data-tab="'+t+'" class="'+(state.tab===t?'active':'')+'">'+p.nav[t]+'</button>').join('')
      + '</nav>'
      + '<button class="btn btn-primary" data-tab="novena">'+p.novena.dayLabel+' '+state.novena.currentDay+' / 54</button>'
      + '</header>'
      + '<main>'
      + '<div class="toolbar">'
      + '<div class="seg">'+LAYOUTS.map(l=>'<button data-layout="'+l+'" class="'+(state.layout===l?'active':'')+'">'+p.layouts[l].short+'</button>').join('')+'</div>'
      + '<div class="seg">'+LANGS.map(l=>'<button data-lang="'+l+'" class="'+(state.language===l?'active':'')+'">'+PACKS[l].langShort+'</button>').join('')+'</div>'
      + '<div class="seg">'+THEMES.map(t=>'<button data-theme="'+t+'" class="'+(state.theme===t?'active':'')+'">'+p.themes[t].short+'</button>').join('')+'</div>'
      + '</div>'
      + '<div class="row" style="margin-bottom:14px;justify-content:space-between">'
      + '<div class="seg"><button data-pmode="rosary" class="'+(state.prayerMode==='rosary'?'active':'')+'">'+p.prayerModes.rosary+'</button><button data-pmode="chaplet" class="'+(state.prayerMode==='chaplet'?'active':'')+'">'+p.prayerModes.chaplet+'</button></div>'
      + (state.prayerMode === 'rosary'
        ? '<div class="parts-row" style="margin-bottom:0">'+PARTS.map(pt=>'<button data-part="'+pt+'" class="'+(state.activePart===pt?'active':'')+'">'+p.parts[pt].short+'</button>').join('')+'</div>'
        : '<span class="muted">'+p.chaplet.subtitle+'</span>')
      + '</div>'
      + bodyHtml
      + '</main>'
      + '<div class="mobile-nav">'
      + ['diagram','editor','gallery','novena'].map(t=>'<button data-tab="'+t+'" class="'+(state.tab===t?'active':'')+'">'+p.nav[t]+'</button>').join('')
      + '</div>'
      + '<input type="file" id="inp-proposed-json" accept=".json,application/json" style="display:none"/>';

    document.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>{ stopTts(); state.tab = el.dataset.tab; render(); });
    document.querySelectorAll('[data-layout]').forEach(el=>el.onclick=()=>{ stopTts(); state.layout = el.dataset.layout; state.activeIndex=0; save(); render(); });
    document.querySelectorAll('[data-lang]').forEach(el=>el.onclick=()=>{ stopTts(); state.language = el.dataset.lang; save(); render(); });
    document.querySelectorAll('[data-theme]').forEach(el=>el.onclick=()=>{ state.theme = el.dataset.theme; save(); render(); });
    document.querySelectorAll('[data-pmode]').forEach(el=>el.onclick=()=>{ stopTts(); state.prayerMode = el.dataset.pmode; state.showClosing = false; save(); render(); });
    document.querySelectorAll('[data-vmode]').forEach(el=>el.onclick=()=>{ state.visualPresetMode = el.dataset.vmode; save(); render(); });
    document.querySelectorAll('[data-tts-pref]').forEach(el=>el.onclick=()=>{ state.ttsPref = el.dataset.ttsPref; save(); render(); });
    const ttsBtn = document.getElementById('btn-tts-toggle');
    if (ttsBtn) ttsBtn.onclick=()=>{
      if (state.ttsSpeaking) { stopTts(); render(); return; }
      const speakCurrentAndAdvance = (sess) => {
        if (!state.ttsAuto || state.showClosing || sess !== ttsSession) {
          state.ttsSpeaking = false; render(); return;
        }
        ttsTimer = setTimeout(() => {
          if (sess !== ttsSession) return;
          if (state.activeIndex < geo.nodes.length - 1) state.activeIndex++;
          else state.showClosing = true;
          render();
          const btnAfter = document.getElementById('btn-tts-toggle');
          if (btnAfter) {
            state.ttsSpeaking = false;
            btnAfter.click();
          }
        }, 900);
      };
      speakTts(activeSpokenText, speakCurrentAndAdvance);
      render();
    };
    document.querySelectorAll('[data-part]').forEach(el=>el.onclick=()=>{ stopTts(); state.activePart = el.dataset.part; state.showClosing = false; save(); render(); });
    document.querySelectorAll('[data-bead-idx]').forEach(el=>el.onclick=()=>{ stopTts(); state.activeIndex = Number(el.dataset.beadIdx); state.showClosing=false; render(); });
    document.querySelectorAll('[data-dec]').forEach(el=>el.onclick=()=>{ stopTts(); state.decadeNum = Number(el.dataset.dec); render(); });
    document.querySelectorAll('[data-var]').forEach(el=>el.onclick=()=>{
      stopTts();
      const [lay,lang,th] = el.dataset.var.split('|');
      state.layout=lay; state.language=lang; state.theme=th;
      state.tab='diagram'; state.activeIndex=0; save(); render();
    });
    document.querySelectorAll('[data-day]').forEach(el=>el.onclick=()=>{ state.novena.currentDay = Number(el.dataset.day); save(); render(); });
    document.querySelectorAll('[data-toggle-part]').forEach(el=>el.onclick=()=>{
      const pt = el.dataset.togglePart, d = state.novena.currentDay;
      const arr = state.novena.completedPartsByDay[d] || [];
      state.novena.completedPartsByDay[d] = arr.includes(pt) ? arr.filter(x=>x!==pt) : arr.concat([pt]);
      save(); render();
    });

    const prev = document.getElementById('btn-prev');
    if (prev) prev.onclick=()=>{ stopTts(); state.activeIndex = Math.max(0, state.activeIndex-1); render(); };
    const next = document.getElementById('btn-next');
    if (next) next.onclick=()=>{
      stopTts();
      if (state.activeIndex < geo.nodes.length - 1) state.activeIndex++;
      else state.showClosing = true;
      render();
    };
    const togClose = document.getElementById('btn-toggle-closing');
    if (togClose) togClose.onclick=()=>{ stopTts(); state.showClosing = !state.showClosing; render(); };
    const markPart = document.getElementById('btn-mark-part');
    if (markPart) markPart.onclick=()=>{
      const d = state.novena.currentDay;
      const arr = state.novena.completedPartsByDay[d] || [];
      if (!arr.includes(state.activePart)) state.novena.completedPartsByDay[d] = arr.concat([state.activePart]);
      save(); render();
    };
    const resetVarBtn = document.getElementById('btn-reset-variant');
    if (resetVarBtn) resetVarBtn.onclick=()=>{
      delete state.variationsConfig[getVarId(state.layout, state.language, state.theme)];
      save(); render();
    };
    const propVarBtn = document.getElementById('btn-prop-variant');
    if (propVarBtn) propVarBtn.onclick=()=>{
      const prop = state.localProposal || BUILT_IN_PROPOSED;
      const vId = getVarId(state.layout, state.language, state.theme);
      if (prop && prop.variationsConfig && prop.variationsConfig[vId]) {
        state.variationsConfig[vId] = JSON.parse(JSON.stringify(prop.variationsConfig[vId]));
        save(); render();
      } else {
        state.pendingPropVar = vId;
        const inp = document.getElementById('inp-proposed-json');
        if (inp) inp.click();
      }
    };
    document.querySelectorAll('[data-reset-var]').forEach(el=>el.onclick=(e)=>{
      e.stopPropagation();
      delete state.variationsConfig[el.dataset.resetVar];
      save(); render();
    });
    document.querySelectorAll('[data-prop-var]').forEach(el=>el.onclick=(e)=>{
      e.stopPropagation();
      const prop = state.localProposal || BUILT_IN_PROPOSED;
      const vId = el.dataset.propVar;
      if (prop && prop.variationsConfig && prop.variationsConfig[vId]) {
        state.variationsConfig[vId] = JSON.parse(JSON.stringify(prop.variationsConfig[vId]));
        save(); render();
      } else {
        state.pendingPropVar = vId;
        const inp = document.getElementById('inp-proposed-json');
        if (inp) inp.click();
      }
    });
    const expJson = document.getElementById('btn-export-json');
    if (expJson) expJson.onclick=()=>{
      const allMap = {};
      LAYOUTS.forEach(lay => LANGS.forEach(lang => THEMES.forEach(th => {
        allMap[getVarId(lay,lang,th)] = getCfg(lay,lang,th);
      })));
      const payloadObj = {
        format:'rosarium-visualizations', schemaVersion:1, exportedAt:new Date().toISOString(),
        name:'Rosarium — 24 Wersje Wizualizacji', scope:'all',
        activeVariationId:getVarId(state.layout,state.language,state.theme),
        layout:state.layout, language:state.language, theme:state.theme,
        variationsConfig:allMap
      };
      const blob = new Blob([JSON.stringify(payloadObj,null,2)],{type:'application/json;charset=utf-8'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href=url; a.download='rosarium-wizualizacje-24-wersje.json'; a.click();
      URL.revokeObjectURL(url);
    };
    const impJson = document.getElementById('inp-import-json');
    if (impJson) impJson.onchange=(e)=>{
      const f = e.target.files && e.target.files[0]; if(!f) return;
      const r = new FileReader();
      r.onload=()=>{
        try {
          const obj = JSON.parse(String(r.result||''));
          if (obj && obj.variationsConfig) {
            Object.assign(state.variationsConfig, obj.variationsConfig);
            if(obj.layout && LAYOUTS.includes(obj.layout)) state.layout=obj.layout;
            if(obj.language && LANGS.includes(obj.language)) state.language=obj.language;
            if(obj.theme && THEMES.includes(obj.theme)) state.theme=obj.theme;
            save(); render();
          }
        } catch(err){}
      };
      r.readAsText(f);
    };
    const propJson = document.getElementById('inp-proposed-json');
    if (propJson) propJson.onchange=(e)=>{
      const f = e.target.files && e.target.files[0]; if(!f) return;
      const r = new FileReader();
      r.onload=()=>{
        try {
          const obj = JSON.parse(String(r.result||''));
          if (obj && obj.variationsConfig) {
            state.localProposal = obj;
            const targetId = state.pendingPropVar || getVarId(state.layout, state.language, state.theme);
            state.pendingPropVar = null;
            if (obj.variationsConfig[targetId]) {
              state.variationsConfig[targetId] = JSON.parse(JSON.stringify(obj.variationsConfig[targetId]));
            }
            save(); render();
          }
        } catch(err){}
      };
      r.readAsText(f);
    };
    const rAllReq = document.getElementById('btn-reset-all-req');
    if (rAllReq) rAllReq.onclick=()=>{ state.confirmResetAll = !state.confirmResetAll; render(); };
    const propAllBtn = document.getElementById('btn-prop-all');
    if (propAllBtn) propAllBtn.onclick=()=>{
      const prop = state.localProposal || BUILT_IN_PROPOSED;
      if (prop && prop.variationsConfig) {
        Object.assign(state.variationsConfig, JSON.parse(JSON.stringify(prop.variationsConfig)));
        save(); render();
      } else {
        state.pendingPropVar = null;
        const inp = document.getElementById('inp-proposed-json');
        if (inp) inp.click();
      }
    };
    const rAllYes = document.getElementById('btn-reset-all-yes');
    if (rAllYes) rAllYes.onclick=()=>{ state.variationsConfig = {}; state.confirmResetAll = false; save(); render(); };
    const rAllNo = document.getElementById('btn-reset-all-no');
    if (rAllNo) rAllNo.onclick=()=>{ state.confirmResetAll = false; render(); };
    ['cross','large','small','cord'].forEach(k=>{
      const inp = document.getElementById('col-'+k);
      if(inp) inp.oninput=(e)=>{ curColors[k]=e.target.value; save(); render(); };
      const hexInp = document.getElementById('col-hex-'+k);
      if(hexInp) hexInp.onchange=(e)=>{ const h = normalizeHex(e.target.value); if(h){ curColors[k]=h; save(); } render(); };
    });
    document.querySelectorAll('[data-kind-lbl]').forEach(el=>el.oninput=(e)=>{ curLabels.byKind[el.dataset.kindLbl]=e.target.value; save(); render(); });
    const singleCol = document.getElementById('single-col');
    if (singleCol) singleCol.oninput=(e)=>{ curColors.byBeadId[node.id] = e.target.value; save(); render(); };
    const singleHex = document.getElementById('single-col-hex');
    if (singleHex) singleHex.onchange=(e)=>{ const h = normalizeHex(e.target.value); if(h){ curColors.byBeadId[node.id] = h; save(); } render(); };
    const singleTransp = document.getElementById('single-col-transp');
    if (singleTransp) singleTransp.onclick=()=>{ curColors.byBeadId[node.id] = 'transparent'; save(); render(); };
    const singleReset = document.getElementById('single-col-reset');
    if (singleReset) singleReset.onclick=()=>{ delete curColors.byBeadId[node.id]; save(); render(); };
    const singleLbl = document.getElementById('single-lbl');
    if (singleLbl) singleLbl.oninput=(e)=>{
      delete curLabels.hiddenBeadIds[node.id];
      if(!e.target.value) delete curLabels.byBeadId[node.id];
      else curLabels.byBeadId[node.id]=e.target.value;
      save(); render();
    };
    const singleHide = document.getElementById('single-lbl-hide');
    if (singleHide) singleHide.onclick=()=>{
      curLabels.hiddenBeadIds[node.id] = !curLabels.hiddenBeadIds[node.id];
      save(); render();
    };
    const descTitle = document.getElementById('single-desc-title');
    if (descTitle) descTitle.onchange=(e)=>{
      curDescs[node.id] = Object.assign({}, curDescs[node.id], { title: e.target.value });
      save(); render();
    };
    const descText = document.getElementById('single-desc-text');
    if (descText) descText.onchange=(e)=>{
      curDescs[node.id] = Object.assign({}, curDescs[node.id], { text: e.target.value });
      save(); render();
    };
    const togAllLbl = document.getElementById('btn-toggle-all-lbl');
    if (togAllLbl) togAllLbl.onclick=()=>{ curLabels.showLetters = curLabels.showLetters === false; save(); render(); };
    const kbdTargetSel = document.getElementById('kbd-target');
    if (kbdTargetSel) kbdTargetSel.onchange=(e)=>{ state.kbdTarget = e.target.value; render(); };
    document.querySelectorAll('[data-kbd-alpha]').forEach(el=>el.onclick=()=>{ state.kbdAlpha = el.dataset.kbdAlpha; render(); });
    function getTargetVal(){
      if(state.kbdTarget==='selected') return curLabels.hiddenBeadIds[node.id] ? '' : (curLabels.byBeadId[node.id]||'');
      return curLabels.byKind[state.kbdTarget.slice(5)] || '';
    }
    function setTargetVal(v){
      const clean = sliceLbl(v);
      if(state.kbdTarget==='selected'){
        delete curLabels.hiddenBeadIds[node.id];
        if(!clean) delete curLabels.byBeadId[node.id];
        else curLabels.byBeadId[node.id] = clean;
      } else {
        curLabels.byKind[state.kbdTarget.slice(5)] = clean;
      }
      save(); render();
    }
    document.querySelectorAll('[data-kbd-ch]').forEach(el=>el.onclick=()=>{
      const ch = el.dataset.kbdCh;
      const chArr = Array.from(ch);
      if(chArr.length >= 2) { setTargetVal(ch); return; }
      const cur = Array.from(getTargetVal());
      setTargetVal(cur.length === 1 ? cur[0] + ch : ch);
    });
    const kbdCase = document.getElementById('kbd-case');
    if (kbdCase) kbdCase.onclick=()=>{ state.kbdUpper = !state.kbdUpper; render(); };
    const kbdBs = document.getElementById('kbd-bs');
    if (kbdBs) kbdBs.onclick=()=>{ setTargetVal(Array.from(getTargetVal()).slice(0,-1).join('')); };
    const kbdClr = document.getElementById('kbd-clr');
    if (kbdClr) kbdClr.onclick=()=>{ setTargetVal(''); };
    const kbdNext = document.getElementById('kbd-next');
    if (kbdNext) kbdNext.onclick=()=>{ state.activeIndex = (state.activeIndex + 1) % geo.nodes.length; render(); };
    const tTog = document.getElementById('btn-timer-toggle');
    if (tTog) tTog.onclick=()=>{
      if (state.timerRunning) { clearInterval(timerInterval); state.timerRunning=false; render(); }
      else {
        if (state.timerSeconds===1800) beep();
        state.timerRunning=true;
        timerInterval = setInterval(()=>{
          if (state.timerSeconds > 0) { state.timerSeconds--; render(); }
          else { clearInterval(timerInterval); state.timerRunning=false; beep(); render(); }
        }, 1000);
        render();
      }
    };
    const tRes = document.getElementById('btn-timer-reset');
    if (tRes) tRes.onclick=()=>{ clearInterval(timerInterval); state.timerRunning=false; state.timerSeconds=1800; render(); };
    const dPrev = document.getElementById('btn-day-prev');
    if (dPrev) dPrev.onclick=()=>{ state.novena.currentDay=Math.max(1, state.novena.currentDay-1); save(); render(); };
    const dNext = document.getElementById('btn-day-next');
    if (dNext) dNext.onclick=()=>{ state.novena.currentDay=Math.min(54, state.novena.currentDay+1); save(); render(); };
    const dDone = document.getElementById('btn-day-done');
    if (dDone) dDone.onclick=()=>{
      const d = state.novena.currentDay;
      if (state.novena.completedDays.includes(d)) state.novena.completedDays = state.novena.completedDays.filter(x=>x!==d);
      else state.novena.completedDays = state.novena.completedDays.concat([d]);
      save(); render();
    };
  }
  render();
})();
</script>
</body>
</html>`;
}
