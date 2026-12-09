const L=require('./logic.js');
function run(seq){const s=L.newState(),out=[];seq.forEach((v,i)=>{const k=L.add('2026-01-01',i);if(v)L.record(s,k,v);else L.gaps(s,k);out.push(s.C)});return [out,s.LM]}
const cases=[[[10,8,10,10],[10,10,10,11],11],[[10,8,8,10,10],[10,10,8,10,11],11],[[8,0,8,8],[8,8,8,9],9],[[8,0,3],[8,8,7],8],[[8,0,0,0],[8,8,7,6],8]];
let bad=0;cases.forEach(([s,c,lm],i)=>{const [o,m]=run(s);const ok=JSON.stringify(o)==JSON.stringify(c)&&m==lm;if(!ok)bad++;console.log(ok?'ok':'FAIL',i+1,o.join(','),'LM',m)});
console.log('level(10min,4/8)=',L.lvl(10,6),'level(2min,4/8)=',L.lvl(2,6),'level(10min,2/4)=',L.lvl(10,0));
process.exit(bad)
