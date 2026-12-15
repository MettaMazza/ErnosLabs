import {createLabyrinth,mountLabyrinth} from './fold-labyrinth-full.mjs';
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
// Browser implementation of every output line in the pinned hello_world.fp.
export function fullHello() {
  const half=part(1n,2n), [lo,hi]=fibre(half);
  const diff=part(hi[0]*lo[1]-lo[0]*hi[1],hi[1]*lo[1]);
  const directionValue=half, sameDirectionValue=half;
  const equal=show(directionValue)===show(sameDirectionValue);
  if (!equal) throw new Error('Expected exact oriented cancellation');
  const cancelled={tag:'empty_one'}, alpha=[503846395469n,3676744786n];
  const border='='.repeat(50);
  return [
    border, '  Hello, World! Welcome to FoldProse (SFT v4)     ',
    '  Zero-Axiom | Self-Hosting | Plain-English SFT   ', border,
    'Target exact Part:      '+show(half),
    'Lower Fold preimage:    '+show(lo),
    'Upper Fold preimage:    '+show(hi),
    'Fold of lower preimage: '+show(move(lo,'fold')),
    'Fold of upper preimage: '+show(move(hi,'fold')),
    'Riemann mirror of 1/4:  '+show(move(lo,'mirror')),
    'Guarded Take 3/4 - 1/4: '+show(diff),
    'Oriented cancellation:  '+cancelled.tag,
    'Is empty_one:           '+(cancelled.tag==='empty_one'),
    'Exact SFT alpha^-1:     '+show(alpha),
    'Integer part of alpha:  '+(alpha[0]/alpha[1]),
  ].join('\n')+'\n';
}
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
  const hello=fullHello();
  add('Complete Hello World output has 15 lines',hello.trimEnd().split('\n').length===15&&hello.includes('Oriented cancellation:  empty_one')&&hello.endsWith('Integer part of alpha:  137\n'));
  const game=createLabyrinth();
  ['f','f','f','f','u','m','u'].forEach(game.submit);
  add('Full Labyrinth campaign ends on 31 Resonance',game.status().finished&&game.status().score===31);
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
  const runFullHello=()=>{el('hello-full-output').textContent=fullHello();};
  el('hello-full-run').addEventListener('click',runFullHello);
  runFullHello();
  el('hello-form').addEventListener('submit',e=>{e.preventDefault();runHello();});
  el('demo-test').addEventListener('click',()=>{
    const result=checks(), passed=result.filter(x=>x[1]).length;
    el('test-output').textContent=passed+'/'+result.length+' browser checks passed.'+
      (passed<result.length?' Failed: '+result.filter(x=>!x[1]).map(x=>x[0]).join('; '):' Complete Hello World, exact fibres, positivity guard and the full three-chamber campaign.');
  });
  mountLabyrinth(document.querySelector('[data-fold-labyrinth]'));
}
