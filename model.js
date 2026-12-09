/* Keel model: the six areas, how they connect, and the loop map. Shared by the home page and the health check. */
const SIZES = {
  seed:{label:"Small",range:"1–25 people"}, early:{label:"Growing",range:"25–150 people"},
  scale:{label:"Scaling",range:"150–1,000 people"}, enterprise:{label:"Large",range:"1,000+ people"}
};
const AREAS = [
 {id:"direction",name:"Direction",ask:"Where are we going?",def:"Mission, strategy and goals: what you're trying to achieve, how you'll win, and what you're choosing not to do.",
  q:["Everyone can explain our mission and top three priorities in their own words.","Every team can show how its work connects to company goals.","We are clear about what we are not doing right now."],
  moves:["Write your top three priorities for the next 90 days on one page, plus three things you are choosing not to do. Share it with everyone.","Ask five people from different teams to name the company's priorities, and compare their answers with yours.","Give every priority one owner and one number that shows progress."],
  good:{seed:"The founders can state the mission, one or two big bets and a 90-day goal that everyone repeats.",early:"3–5 company goals for the year, with each team owning results that ladder up to them.",scale:"A multi-year strategy, an annual plan and quarterly goals, with explicit trade-offs between bets.",enterprise:"Strategy cascades through business units, with clear choices about where money and people go."}},
 {id:"ownership",name:"Ownership",ask:"Who owns what, and who decides?",def:"How teams are organized, who is accountable for each outcome, and who has the right to make which decisions.",
  q:["Every important outcome has one clearly accountable owner.","People know which decisions they can make and when to escalate.","Decisions stick once they're made, and the reasoning is shared."],
  moves:["List your ten most frequent cross-team decisions and write down who decides each one.","Name one accountable owner for each important outcome. If two names come up, pick one.","Start a simple decision log: what was decided, by whom, why, and when."],
  good:{seed:"A simple 'who owns what' list, and founders who decide quickly and write down why.",early:"Functional leaders in place and written decision rights for hiring, pricing, roadmap and spend.",scale:"Teams organized around customers or products, the seams between them owned, and a searchable decision log.",enterprise:"A clear model for business units and shared services, approval thresholds, and fast lanes for easy-to-reverse decisions."}},
 {id:"workflow",name:"Workflow",ask:"How does work get done?",def:"The processes, handoffs and tools that turn plans into results.",
  q:["Our most important workflows are clear from start to finish.","Work rarely gets dropped or delayed when it passes between teams.","Our tools fit how we work, with few workarounds or duplicate entry."],
  moves:["Map your most important workflow from request to done on one page, and mark every handoff.","Ask the people doing the work where it gets stuck most often, and fix the top one first.","Find where the same information is typed in twice, and remove the worst case."],
  good:{seed:"Short checklists for the few things that repeat, and one place for docs and tasks.",early:"Core workflows mapped with owners (selling, delivering, hiring) and core systems chosen.",scale:"End-to-end process owners, measured cycle times and integrated tools.",enterprise:"Standard processes with room for local variation, plus automation and shared platforms."}},
 {id:"cadence",name:"Cadence",ask:"How do we stay in sync and learn?",def:"The rhythm of meetings, reviews and numbers where information meets decisions.",
  q:["Our recurring meetings each have a clear purpose and end with decisions or actions.","Leaders can see the key numbers without chasing anyone, and they trust them.","We regularly review results and adjust plans based on what we learn."],
  moves:["Review every recurring meeting: write down its purpose and the decision it should produce, or cancel it.","Pick 5–7 numbers leaders look at every week, each with one definition and one owner.","End each month with a 30-minute review: what worked, what didn't, and what changes."],
  good:{seed:"A weekly team sync, a weekly look at a few survival numbers, and a quarterly goal reset.",early:"A weekly leadership meeting, a monthly business review on one dashboard, and quarterly planning.",scale:"Tiered meetings (team, function, exec) with clear inputs and outputs, and agreed metric definitions.",enterprise:"One management calendar linking strategy, budget, talent and risk reviews, with decision-grade reporting."}},
 {id:"people",name:"People",ask:"Do we have enough of the right people?",def:"The skills, capacity and leadership needed to deliver the strategy.",
  q:["We have the skills we need for the next 12 months.","Workload is visible, and no team or person is chronically overloaded.","Managers coach and develop their people well."],
  moves:["Make workload visible: list what each team is carrying next to what it can realistically handle.","Find the roles with no backup and plan cover for the top three.","Make sure every manager holds a regular 1:1 with each person on their team."],
  good:{seed:"Generalists hired for range and values; founders know everyone's workload.",early:"A hiring plan tied to the goals, first manager training, and regular 1:1s.",scale:"Workforce planning, career paths, leadership development and visible capacity.",enterprise:"Strategic workforce planning, succession for top roles and internal mobility."}},
 {id:"culture",name:"Culture & rewards",ask:"What behavior do we reward?",def:"The norms people actually follow, and what gets recognized, paid and promoted.",
  q:["What gets rewarded and promoted matches what our strategy needs.","People raise bad news and disagree openly without fear.","Our stated values match how leaders actually behave."],
  moves:["Compare what got people promoted or rewarded last year with what your strategy says matters.","In your next leadership meeting, ask what bad news you aren't hearing, and thank the first person who answers.","Pick one stated value and agree one visible behavior leaders will model this quarter."],
  good:{seed:"Values written from how the founders actually behave, and frequent, specific recognition.",early:"Values used in hiring and reviews; goals and pay that don't pit teams against each other.",scale:"Performance and pay tied to goals and values, and rituals that carry the culture across teams.",enterprise:"Leaders modelling the values visibly; balanced scorecards and calibration across units."}}
];
const AR = Object.fromEntries(AREAS.map(a=>[a.id,a]));
const EDGES = [
 ["direction","ownership","Direction tells you which outcomes need owners and which decisions matter most.","gives priorities to"],
 ["ownership","workflow","Clear owners and decision rights keep work moving instead of waiting for answers.","unblocks"],
 ["workflow","cadence","The work produces the results and numbers you review.","produces results for"],
 ["cadence","direction","Regular reviews show what's working, so you can adjust direction.","informs"],
 ["people","ownership","You can only hand ownership to people ready and able to hold it."],
 ["people","workflow","Skills and capacity set how much work gets done, and how well."],
 ["culture","people","What you reward decides who stays, who leaves and how they behave."],
 ["culture","cadence","Teams that feel safe raising bad news make reviews honest and useful."],
 ["direction","culture","Goals only stick when they are what gets rewarded."]
];
const DEG = {}; AREAS.forEach(a=>DEG[a.id]=0); EDGES.forEach(([a,b])=>{DEG[a]++;DEG[b]++});
const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const band = s => s==null?"none":s>=3.75?"strong":s>=3?"steady":s>=2.25?"strained":"critical";
const BAND = {strong:"Strong",steady:"Steady",strained:"Strained",critical:"Critical",none:"Not scored"};
const hcol = s => `var(--h-${band(s)})`;

/* The loop map. scoreOf(id) returns a 1–5 score or null; hl is the area to highlight.
   Two layouts: wide (laptop) and compact (phone), where the human system sits under the loop. */
const LAYOUTS = {
  wide:{vb:[800,540], h:76, wrap:[27,24], labels:true,
    pos:{direction:[400,70,200],ownership:[695,270,200],workflow:[400,470,200],cadence:[105,270,200],people:[305,281,180],culture:[495,281,180]},
    loop:{"direction>ownership":[[502,70],[695,70],[695,228]],"ownership>workflow":[[695,312],[695,470],[504,470]],"workflow>cadence":[[296,470],[105,470],[105,312]],"cadence>direction":[[105,228],[105,70],[296,70]]},
    human:[210,227,380,108,218,219], c:[400,270]},
  compact:{vb:[380,500], h:76, wrap:[21,21], labels:false,
    pos:{direction:[190,46,180],ownership:[290,166,164],workflow:[190,286,180],cadence:[90,166,164],people:[98,440,172],culture:[282,440,172]},
    loop:{"direction>ownership":[[282,46],[290,46],[290,126]],"ownership>workflow":[[290,206],[290,286],[282,286]],"workflow>cadence":[[98,286],[90,286],[90,206]],"cadence>direction":[[90,126],[90,46],[98,46]]},
    human:[6,386,368,108,12,378], c:[190,166]}
};
function wrapText(s,max){ const w=s.split(" "), L=[""]; w.forEach(x=>{ const l=L[L.length-1]; if((l+" "+x).trim().length>max&&l) L.push(x); else L[L.length-1]=(l+" "+x).trim(); }); return L.slice(0,2); }
const compactMap = () => !!window.matchMedia?.("(max-width:560px)").matches;
function mapSvg(scoreOf, hl, plain){
  const L=LAYOUTS[compactMap()?"compact":"wide"], [cx,cy]=L.c;
  const edges=EDGES.filter(([a,b])=>L.loop[a+">"+b]).map(([a,b,,lab])=>{ const [p0,c,p1]=L.loop[a+">"+b], mx=.25*p0[0]+.5*c[0]+.25*p1[0], my=.25*p0[1]+.5*c[1]+.25*p1[1], dx=mx-cx, dy=my-cy, dl=Math.hypot(dx,dy);
    return `<path class="edge" d="M${p0} Q${c} ${p1}" marker-end="url(#ah)"/>`+(L.labels?`<text class="elab" x="${(mx+dx/dl*16).toFixed(0)}" y="${(my+dy/dl*16+4).toFixed(0)}" text-anchor="middle">${lab}</text>`:""); }).join("");
  const node=id=>{ const [x,y,w]=L.pos[id], h=L.h, a=AR[id], s=scoreOf(id), on=id===hl, lines=wrapText(a.ask,w>190?L.wrap[0]:L.wrap[1]);
    return `<g class="node${on?" hl":""}"><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="10" style="stroke:${on?"var(--accent)":hcol(s)}"/>
      <text class="nm" x="${x-w/2+12}" y="${y-h/2+24}">${esc(a.name)}</text>
      <text class="sc" x="${x+w/2-12}" y="${y-h/2+24}" text-anchor="end" style="fill:${hcol(s)}">${s==null?"":s.toFixed(1)}</text>
      ${lines.map((l,i)=>`<text class="qq" x="${x-w/2+12}" y="${y-h/2+46+i*16}">${esc(l)}</text>`).join("")}</g>`; };
  const [hx,hy,hw,hh,tx,ty]=L.human;
  return `<svg class="map${plain?" plain":""}${compactMap()?" compact":""}" viewBox="0 0 ${L.vb[0]} ${L.vb[1]}" role="img" aria-label="The Keel loop: Direction, Ownership, Workflow and Cadence in a cycle, with People and Culture and rewards as the human system that shapes every step">
    <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted)"/></marker></defs>
    <g class="human"><rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" rx="14"/><text x="${tx}" y="${ty}">Human system · shapes every step</text></g>
    ${edges}${["direction","ownership","workflow","cadence","people","culture"].map(node).join("")}</svg>`;
}
/* Redraw when the screen crosses the phone breakpoint. */
function onMapLayoutChange(fn){ window.matchMedia?.("(max-width:560px)").addEventListener?.("change", fn); }
