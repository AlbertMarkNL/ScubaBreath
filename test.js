const L=require('./logic.js');
function run(seq){const s=L.newState(),out=[];seq.forEach((v,i)=>{const k=L.add('2026-01-01',i);if(v)L.record(s,k,v);else L.gaps(s,k);out.push(s.C)});return [out,s.LM]}
const cases=[[[10,8,10,10],[10,10,10,11],11],[[10,8,8,10,10],[10,10,8,10,11],11],[[8,0,8,8],[8,8,8,9],9],[[8,0,3],[8,8,7],8],[[8,0,0,0],[8,8,7,6],8]];
let bad=0;cases.forEach(([s,c,lm],i)=>{const [o,m]=run(s);const ok=JSON.stringify(o)==JSON.stringify(c)&&m==lm;if(!ok)bad++;console.log(ok?'ok':'FAIL',i+1,o.join(','),'LM',m)});
console.log('level(10min,4/8)=',L.lvl(10,6),'level(2min,4/8)=',L.lvl(2,6),'level(10min,2/4)=',L.lvl(10,0));
const pa=(l,x,d)=>JSON.stringify(L.pbAccept(l,x,d));const l1=[{d:'2026-12-01',s:100}];
[[pa([],300,'2026-12-09'),'{"sec":300,"capped":false}'],[pa(l1,150,'2026-12-09'),'{"sec":120,"capped":true}'],[pa(l1,150,'2027-01-05'),'{"sec":150,"capped":false}']].forEach(([a,b],i)=>{if(a!=b){bad++;console.log('FAIL pb',i+1,a)}else console.log('ok pb',i+1)});
process.exit(bad)
