/* Home page demo: an example organization's functions and how they work together.
   Click a connection to zoom in on what sits behind it. All data here is an illustration. */
const FUNCS = {
  lead:{name:"Leadership", h:"steady"}, sales:{name:"Sales", h:"strained"}, product:{name:"Product", h:"strained"},
  eng:{name:"Engineering", h:"strained"}, cs:{name:"Customer success", h:"steady"}, ops:{name:"Operations", h:"strong"},
  fin:{name:"Finance", h:"strong"}, people:{name:"People", h:"steady"}
};
const FPOS = {
  wide:{vb:[600,400], w:168, pos:{lead:[300,26],product:[455,86],eng:[514,200],cs:[455,314],ops:[300,374],fin:[145,314],people:[86,200],sales:[145,86]}},
  compact:{vb:[380,500], w:150, pos:{lead:[190,30],product:[280,110],eng:[303,250],cs:[280,390],ops:[190,470],fin:[100,390],people:[77,250],sales:[100,110]}}
};
const FLINKS = [
  {a:"sales",b:"product",h:"critical",title:"Sales and Product are out of sync",
   found:[["Decision","Enterprise pricing has been open for 23 days with no named decider.","Ownership","Keel decision log"],
          ["Goal","“Win 10 enterprise customers”: 2 of 5 key results are off track.","Direction","Google Sheets · Company goals"],
          ["Work","The enterprise tier launch is waiting on usage billing, which Product hasn't scheduled.","Workflow","Google Sheets · Roadmap"]],
   fix:"Name one decider for enterprise pricing and set a date. That one decision unblocks the launch and two sales goals."},
  {a:"people",b:"eng",h:"strained",title:"Engineering is over capacity",
   found:[["Capacity","Engineering is carrying 9 workstreams with room for 6.","People","Google Sheets · Workstreams"],
          ["Risk","2 senior roles have no backup.","People","Keel gaps list"],
          ["Plan","The hiring plan isn't linked to this quarter's goals.","Direction","Google Sheets · Hiring plan"]],
   fix:"Pause or re-scope three workstreams now, and tie the next two hires to the goals they unblock."},
  {a:"eng",b:"cs",h:"strained",title:"Release handoffs are dropping",
   found:[["Gap","Customer success heard about 4 of the last 6 releases after customers did.","Workflow","Keel gaps list"],
          ["Cadence","No recurring meeting covers upcoming releases.","Cadence","Keel operating rhythm"]],
   fix:"Add a customer success sign-off to the release checklist, and a 15-minute release preview each week."},
  {a:"lead",b:"sales",h:"steady",title:"Leadership and Sales are working well",found:[],fix:""},
  {a:"lead",b:"product",h:"steady",title:"Leadership and Product are working well",found:[],fix:""},
  {a:"product",b:"eng",h:"steady",title:"Product and Engineering are working well",found:[],fix:""},
  {a:"cs",b:"ops",h:"steady",title:"Customer success and Operations are working well",found:[],fix:""},
  {a:"ops",b:"fin",h:"strong",title:"Operations and Finance are working well",found:[],fix:""},
  {a:"fin",b:"people",h:"strong",title:"Finance and People are working well",found:[],fix:""},
  {a:"fin",b:"sales",h:"steady",title:"Finance and Sales are working well",found:[],fix:""}
];
const HLABEL = {strong:"Working well",steady:"Steady",strained:"Strained",critical:"Out of sync"};
let fSel = 0;

function orgMapSvg(){
  const L = FPOS[compactMap()?"compact":"wide"], P = L.pos, w = L.w, h = 40;
  const lines = FLINKS.map((l,i)=>{ const [x1,y1]=P[l.a], [x2,y2]=P[l.b], on=i===fSel, issue=l.found.length>0;
    return `<g class="flink${on?" on":""}${issue?" issue":""}" data-link="${i}" tabindex="-1">
      <line class="hit" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>
      <line class="ln" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--h-${l.h})"/></g>`; }).join("");
  const nodes = Object.entries(FUNCS).map(([id,f])=>{ const [x,y]=P[id], on=FLINKS[fSel].a===id||FLINKS[fSel].b===id;
    return `<g class="fnode${on?" on":""}"><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="9" style="stroke:var(--h-${f.h})"/>
      <circle cx="${x-w/2+14}" cy="${y}" r="4" style="fill:var(--h-${f.h})"/><text x="${x-w/2+26}" y="${y+5}">${esc(f.name)}</text></g>`; }).join("");
  return `<svg class="orgmap" viewBox="0 0 ${L.vb[0]} ${L.vb[1]}" role="img" aria-label="Example map of eight functions and the connections between them, colored by how well each pair works together">${lines}${nodes}</svg>`;
}
function zoomPanel(){
  const l = FLINKS[fSel];
  const head = `<div class="row" style="justify-content:space-between"><span class="label">Zoomed in · ${esc(FUNCS[l.a].name)} ↔ ${esc(FUNCS[l.b].name)}</span><span class="chip"><span class="dot" style="background:var(--h-${l.h})"></span>${HLABEL[l.h]}</span></div><h3>${esc(l.title)}</h3>`;
  if (!l.found.length) return head + `<p class="muted">Shared goals, named owners, no stalled decisions and no open gaps between these two teams. Nothing to fix here right now.</p>`;
  return head + `<ul class="found">${l.found.map(([k,t,area,src])=>`<li><span class="label">${esc(k)}</span><p>${esc(t)}</p><p class="src"><span class="chip">Why: ${esc(area)}</span><span class="muted">From ${esc(src)}</span></p></li>`).join("")}</ul>
    <div class="sync"><span class="label">Fix this first</span>${esc(l.fix)}</div>`;
}
function issueButtons(){
  return FLINKS.map((l,i)=>l.found.length?`<button class="btn small${i===fSel?" sel":""}" data-link="${i}" aria-pressed="${i===fSel}"><span class="dot" style="background:var(--h-${l.h})"></span>${esc(FUNCS[l.a].name)} ↔ ${esc(FUNCS[l.b].name)}</button>`:"").join("");
}
function drawOrgMap(){
  document.getElementById("orgmap").innerHTML = orgMapSvg();
  document.getElementById("zoom").innerHTML = zoomPanel();
  document.getElementById("issues").innerHTML = issueButtons();
}
document.addEventListener("click", ev => {
  const t = ev.target.closest("[data-link]"); if (!t) return;
  fSel = +t.dataset.link; drawOrgMap();
  /* On narrow screens the zoom panel sits below the map, so bring it into view. */
  if (window.matchMedia?.("(max-width:860px)").matches) document.getElementById("zoom").scrollIntoView({behavior:"smooth", block:"start"});
});
