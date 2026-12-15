const gcd = (a,b) => b === 0n ? a : gcd(b,a%b);
export function part(a,b) {
  if (a < 1n || b < a) throw new RangeError('Enter a positive fraction no greater than 1.');
  const g = gcd(a,b); return [a/g,b/g];
}
const show = ([a,b]) => a+'/'+b;
export function move([a,b], kind) {
  if (kind==='fold') return part(2n*a-(2n*a>b?b:0n),b);
  if (kind==='lower') return part(a,2n*b);
  if (kind==='upper') return part(a+b,2n*b);
  if (kind==='mirror' && a < b) return part(b-a,b);
  if (kind==='mirror') return null;
  throw new RangeError('Unknown move');
}
export const chambers = [[part(5n,8n),part(1n,1n),3],[part(3n,8n),part(7n,8n),2],[part(1n,3n),part(5n,6n),2]];
function fibre(x) { return [move(x,'lower'),move(x,'upper')]; }
export function checks() {
  const results=[];
  const add=(name,pass)=>results.push([name,pass]);
  const half=part(1n,2n), [lo,hi]=fibre(half);
  add('Hello World: distinct preimages 1/4 and 3/4',show(lo)==='1/4'&&show(hi)==='3/4');
  add('Both fold to exactly 1/2',[lo,hi].every(x=>show(move(x,'fold'))==='1/2'));
  add('Mirror at 1 is blocked',move(part(1n,1n),'mirror')===null);
  [['fold','fold','fold'],['fold','upper'],['mirror','upper']].forEach((ms,i)=>{
    const [start,goal,par]=chambers[i]; const result=ms.reduce(move,start);
    add('Labyrinth chamber '+(i+1)+' reaches target at par',show(result)===show(goal)&&ms.length===par);
  });
  return results;
}
if (typeof document!=='undefined') {
  const el=id=>document.getElementById(id);
  const runHello=()=>{
    const a=el('num').value,b=el('den').value,o=el('hello-output');
    if (!/^[1-9]\d{0,3}$/.test(a)||!/^[1-9]\d{0,3}$/.test(b)) {o.textContent='Enter whole numbers from 1 to 9999.'; return;}
    try {const x=part(BigInt(a),BigInt(b)), [l,h]=fibre(x);
    o.textContent=[
      'Target:        '+show(x),
      'Lower fibre:   '+show(l),
      'Upper fibre:   '+show(h),
      'Fold(lower):   '+show(move(l,'fold')),
      'Fold(upper):   '+show(move(h,'fold')),
      'Mirror(lower): '+show(move(l,'mirror')),
    ].join('\n');
    } catch(e) {o.textContent=e.message;}
  };
  el('hello-form').addEventListener('submit',e=>{e.preventDefault();runHello();});
  el('demo-test').addEventListener('click',()=>{
    const result=checks(), passed=result.filter(x=>x[1]).length;
    el('test-output').textContent=passed+'/'+result.length+' browser checks passed.'+
      (passed<result.length?' Failed: '+result.filter(x=>!x[1]).map(x=>x[0]).join('; '):' Exact fibres, positivity guard and all three chamber routes.');
  });
  let current,goal,par,count,solved;
  const render=()=>{
    el('board').textContent='Current: '+show(current)+' · Target: '+show(goal)+' · Moves: '+count+' · Par: '+par+(solved?' · Chamber cleared!':'');
    for(const b of el('moves').querySelectorAll('[data-move]'))
      b.disabled=(solved||count>=100)&&!['reset','probe'].includes(b.dataset.move);
  };
  const reset=()=>{
    [current,goal,par]=chambers[Number(el('chamber').value)]; count=0; solved=false;
    el('trail').replaceChildren(); el('probe').textContent='';render();
  };
  el('chamber').addEventListener('change',reset);
  el('moves').addEventListener('click',e=>{
    const btn=e.target.closest('button[data-move]');
    if(!btn) return;
    const k=btn.dataset.move;
    if(k==='reset') return reset();
    if(k==='probe') {
      const [l,h]=fibre(current), mirror=move(current,'mirror');
      el('probe').textContent='Lower fibre: '+show(l)+' · Upper fibre: '+show(h)+(mirror?' · Mirror: '+show(mirror):' · Mirror blocked at 1.');
      return;
    }
    if(solved||count>=100) return;
    const next=move(current,k);
    if(!next) {el('probe').textContent='Mirror is blocked at 1. Move not counted.';return;}
    const line=document.createElement('li');
    line.textContent=k[0].toUpperCase()+k.slice(1)+': '+show(current)+' → '+show(next);
    el('trail').append(line); current=next; count++; solved=show(current)===show(goal);
    el('probe').textContent=count===100&&!solved?'Reset the chamber to continue. This browser demo is limited to 100 moves per round.':'';
    render();
    if(solved||count===100) el('moves').querySelector('[data-move="reset"]').focus();
  });
  runHello(); reset();
}
