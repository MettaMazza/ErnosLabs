import {chambers,move,part} from './sft-demo-core.mjs';
const sep='========================================================';
const title=['The Binary Awakening','The Riemann Mirror Vault','The Periodic Fibre Sanctum'];
const lore=[
  '  Dyadic fractions ascend cleanly to the Complete One (1/1) under repeated Fold.',
  '  Combine Fold dynamics with upper fibre unfolding to reach the upper chamber.',
  '  Odd denominators orbit forever under Fold alone (1/3 <-> 2/3). Unfold to escape!',
];
const help=[
  '  Commands:',
  '    fold   (f) : Apply exact SFT Fold F(x) on (0, 1]',
  '    lower  (l) : Unfold to lower preimage fibre x/2',
  '    upper  (u) : Unfold to upper preimage fibre (x+1)/2',
  '    mirror (m) : Reflect across Half-One axis (1 - x; requires x < 1)',
  '    probe  (p) : Inspect exact fibres, mirror, and guarded gap',
  '    reset  (r) : Restart current chamber',
  '    quit   (q) : Leave the Labyrinth',
];
const labels={fold:'Fold',lower:'Lower Preimage',upper:'Upper Preimage',mirror:'Riemann Mirror'};
const aliases={f:'fold',l:'lower',u:'upper',m:'mirror',p:'probe',r:'reset',h:'help',q:'quit','':'quit'};
const show=x=>x.join('/');
const cell=([a,b])=>Number((16n*a+b-1n)/b);
function map(pos,goal){
  const p=cell(pos),g=cell(goal);
  return '['+Array.from({length:16},(_,j)=>{const i=j+1;return i===p&&i===g?'#':i===p?'@':i===g?'*':i===8?'|':'-';}).join('')+']';
}
function probe(pos,goal){
  const mirror=move(pos,'mirror');
  const [a,b]=pos,[c,d]=goal, diff=a*d-c*b;
  const gap=diff===0n?'  Distance to goal:       UNISON (exact match!)':
    '  Exact gap ('+(diff>0n?'pos - goal':'goal - pos')+'): '+show(part(diff>0n?diff:-diff,b*d));
  return [
    '  --- Exact SFT Fibre Probe ---',
    '  Current Part x:         '+show(pos),
    '  Fold F(x):              '+show(move(pos,'fold')),
    '  Lower preimage (x/2):   '+show(move(pos,'lower')),
    '  Upper preimage (x+1)/2: '+show(move(pos,'upper')),
    '  Riemann mirror (1-x):   '+(mirror?show(mirror):'FORBIDDEN at 1/1 (no semantic zero in SFT)'),
    gap,
  ];
}
export function createLabyrinth(){
  let chamber=0,turn=1,pos=chambers[0][0],score=1,finished=false;
  const lines=[sep,'        FOLD LABYRINTH: PATH TO THE ONE (SFT v4)        ',
    "   Written 100% in FoldProse | Zero Floats | Zero '0'   ",sep,
    '  Map legend: @ = you, * = goal, | = 1/2 axis, # = unison',...help];
  const prompt=()=>{
    const [,goal]=chambers[chamber];
    lines.push('  '+map(pos,goal)+'  pos='+show(pos)+'  goal='+show(goal)+'  turn='+turn,
      '  Move [fold/lower/upper/mirror/probe/reset/help/quit]>');
  };
  const open=()=>{
    const [start,goal,par]=chambers[chamber]; pos=start;turn=1;
    lines.push('', '=== Chamber '+(chamber+1)+': '+title[chamber]+' ===',
      lore[chamber], '  Goal exact Part: '+show(goal)+'  |  Par moves: '+par);prompt();
  };
  const submit=raw=>{
    if(finished)return [];
    const offset=lines.length, kind=Object.hasOwn(aliases,raw)?aliases[raw]:raw;
    const [start,goal,par]=chambers[chamber];
    if(Object.hasOwn(labels,kind)){
      const next=move(pos,kind);
      if(!next)lines.push('  !! SFT Positivity Guard: mirror of 1/1 is forbidden (There Is No Nothing).');
      else{
        lines.push('  >> '+labels[kind]+': '+show(pos)+' -> '+show(next));pos=next;
        if(show(pos)===show(goal)){
          lines.push('  *** CHAMBER '+(chamber+1)+' CLEARED in '+turn+' move(s)! ***',
            turn<=par?'  *** PAR-OPTIMAL SFT PATH! (+10 Resonance) ***':'  *** Chamber conquered! (+5 Resonance) ***');
          score+=turn<=par?10:5;chamber++;
          if(chamber===chambers.length){
            finished=true;lines.push('',sep,'   VICTORY! YOU HAVE MASTERED THE SFT FOLD LABYRINTH!   ',
              '   Final Exact SFT Resonance Score: '+score,sep);
          }else open();
          return lines.slice(offset);
        }
        turn++;
      }
    }else if(kind==='help')lines.push(...help);
    else if(kind==='probe')lines.push(...probe(pos,goal));
    else if(kind==='reset'){pos=start;turn=1;lines.push('  >> Resetting chamber to starting exact Part...');}
    else if(kind==='quit'){finished=true;lines.push('', '  Journey paused. Current Exact SFT Score: '+score);return lines.slice(offset);}
    else lines.push('  ?? Unknown command: '+raw,"  Type 'help' for valid SFT moves.");
    prompt();return lines.slice(offset);
  };
  open();
  return {submit,transcript:()=>lines.join('\n')+'\n',status:()=>({
    finished,score,turn,title:title[chamber], chamber:chamber+1,
    position:show(pos),goal:chamber<chambers.length?show(chambers[chamber][1]):null
  })};
}

export function mountLabyrinth(root){
  if(!root)return;
  let game;
  const start=root.querySelector('[data-lab-start]'),session=root.querySelector('[data-lab-session]');
  const log=root.querySelector('[data-lab-log]'),summary=root.querySelector('[data-lab-summary]');
  const form=root.querySelector('[data-lab-form]'),input=root.querySelector('[data-lab-command]');
  const buttons=root.querySelectorAll('[data-lab-move]'),restart=root.querySelector('[data-lab-restart]');
  const render=(added)=>{
    const s=game.status();
    if(added)log.append(document.createTextNode(added.join('\n')+'\n'));
    else log.textContent=game.transcript();
    log.scrollTop=added?log.scrollHeight:0;
    summary.textContent=s.finished?'Journey ended. Score: '+s.score+'.':
      'Chamber '+s.chamber+' · '+s.title+' · Current: '+s.position+' · Goal: '+s.goal+' · Turn: '+s.turn+' · Score: '+s.score;
    input.disabled=s.finished;form.querySelector('button[type=submit]').disabled=s.finished;
    for(const button of buttons)button.disabled=s.finished;
    if(s.finished)restart.focus();
  };
  const begin=()=>{
    game=createLabyrinth();
    input.value='';
    start.hidden=true;
    session.hidden=false;
    render();
    log.focus({preventScroll:true});
  };
  const send=command=>{ if(!game)return;const added=game.submit(command);if(added.length)render(added); };
  start.addEventListener('click',begin);
  form.addEventListener('submit',e=>{e.preventDefault();const raw=input.value;input.value='';send(raw);});
  for(const b of buttons)b.addEventListener('click',()=>send(b.dataset.labMove));
  restart.addEventListener('click',begin);
}
