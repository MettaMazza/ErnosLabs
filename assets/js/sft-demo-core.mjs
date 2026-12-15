const gcd = (a,b) => b === 0n ? a : gcd(b,a%b);
export function part(a,b) {
  if (a < 1n || b < a) throw new RangeError('Enter a positive fraction no greater than 1.');
  const g = gcd(a,b); return [a/g,b/g];
}
export const show = ([a,b]) => a+'/'+b;
export function move([a,b], kind) {
  if (kind==='fold') return part(2n*a-(2n*a>b?b:0n),b);
  if (kind==='lower') return part(a,2n*b);
  if (kind==='upper') return part(a+b,2n*b);
  if (kind==='mirror' && a < b) return part(b-a,b);
  if (kind==='mirror') return null;
  throw new RangeError('Unknown move');
}
export const chambers = [[part(5n,8n),part(1n,1n),3],[part(3n,8n),part(7n,8n),2],[part(1n,3n),part(5n,6n),2]];
