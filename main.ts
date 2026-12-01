import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const[D,V,R,Q,K,U,C]='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ').map(c=>({e:c}));
const h=v=>v&&typeof v=='object'&&typeof v.e=='string';
const N=v=>typeof v=='number',S=v=>typeof v=='string',B=v=>typeof v=='boolean';
const fin=x=>isFinite(x)?x:U;
const TR=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d?\d?(?::\$?[A-Z]\$?[1-9]\d?\d?)?)(?![\w.(])|(\w[\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function tok(s){const o=[];let a=0;while(a<s.length){TR.lastIndex=a;const m=TR.exec(s);if(!m)break;a=TR.lastIndex;for(let k=1;k<6;k++)if(m[k]){o.push([k,m[k]]);break}}return o}
function parse(src,rs){const ts=tok(src);let i=0;
const isOp=v=>ts[i]&&ts[i][0]==5&&ts[i][1]==v;
const ex=v=>{if(!isOp(v))throw 0;i++};
const prim=()=>{const t=ts[i++];if(!t)throw 0;
if(t[0]<3)return['l',t[0]==1?+t[1]:t[1].slice(1,-1).replaceAll('""','"')];
if(t[0]==3){const q=t[1].replace(/[$]/g,'').split(':'),a=q[0],x=a.charCodeAt(0)-64,y=+a.slice(1);let n;if(!q[1])n=['r',x,y];else{const b=q[1],u=b.charCodeAt(0)-64,v=+b.slice(1);n=['g',x<u?x:u,y<v?y:v,x<u?u:x,y<v?v:y]}rs.push(n);return n}
if(t[0]==4){const w=t[1].toUpperCase();if(isOp('(')){i++;const a=[];while(!isOp(')')){a.push(lv(0));if(!isOp(','))break;i++}ex(')');return['f',w,a]}return w=='TRUE'||w=='FALSE'?['l',w=='TRUE']:['m',w]}
if(t[1]=='('){const e=lv(0);ex(')');return e}throw 0};
const un=()=>{let s=1;while(isOp('-')||isOp('+')){if(isOp('-'))s=-s;i++}let a=prim();while(isOp('%')){i++;a=['p',a]}return s<0?['u',a]:a};
const LS=['<=>=<><>','&','+-','*/','^',''];
const lv=d=>{let a=d>4?un():lv(d+1);while(ts[i]&&ts[i][0]==5&&LS[d].includes(ts[i][1])){const o=ts[i++][1];a=['b',o,a,d>4?un():lv(d+1)]}return a};
const t=lv(0);if(ts[i])throw 0;return t}
const NRE=/^\s*([+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>N(v)?v:v==null?0:h(v)?v:B(v)?v?1:0:(m=>!m?V:m[4]=='%'?+m[1]/100:+m[1])(NRE.exec(v));
const toT=v=>S(v)?v:v==null?'':h(v)?v:B(v)?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const toB=v=>B(v)||h(v)?v:v==null?false:N(v)?v!=0:({TRUE:true,FALSE:false}[v.toUpperCase()]??V);
const rk=v=>N(v)?0:S(v)?1:2;
const ord=(a,b)=>{if(a==null||b==null){if(a==null&&b==null)return 0;if(a==null)a=N(b)?0:S(b)?'':false;else b=N(a)?0:S(a)?'':false}const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1){a=a.toLowerCase();b=b.toLowerCase();return a<b?-1:a>b?1:0}return a<b?-1:a>b?1:0};
const fmt=v=>h(v)?v.e:B(v)?v?'TRUE':'FALSE':S(v)?'"'+v+'"':''+(v||0);
function run(cells){const at={};for(const x of cells)at[x.r*32+x.c]=x;
const fs=cells.filter(x=>x.f);
for(const f of fs){const o=new Set();for(const t of f.rs){if(t[0]=='r'){const x=at[t[2]*32+t[1]];if(x&&x.f)o.add(x)}else for(const x of fs)if(x.c>=t[1]&&x.c<=t[3]&&x.r>=t[2]&&x.r<=t[4])o.add(x)}f.d=o}
for(const f of fs){const s=new Set([f]);const go=w=>{for(const u of w.d){if(u==f)return 1;if(!s.has(u)&&(s.add(u),go(u)))return 1}return 0};if(go(f))f.k=1}
const val=(c,r)=>{const x=at[r*32+c];return!x?null:!x.f?x.v:x.k?C:x.v??(x.v=ev(x.ast)??0)};
const rectOf=n=>n[0]=='g'?n:n[0]=='r'?['g',n[1],n[2],n[1],n[2]]:null;
const cellsOf=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(val(c,r));return o};
const nums=as=>{const o=[];for(const a of as){const q=rectOf(a);const vs=q?cellsOf(q):[toN(ev(a))];for(const v of vs){if(h(v))return v;if(N(v)||!q)o.push(v)}}return o};
const look=(v,ls,t)=>{let f=-1;for(const[k,x]of ls.entries()){if(x==null||h(x)||rk(x)!=rk(v))continue;const o=ord(x,v);if(t==0){if(o==0)return k}else if(t==1?o<=0:o>=0)f=k;else break}return f};
const side=(a,l)=>a.length<1||a.length>2?V:(t=>h(t)?t:(n=>h(n)?n:n<0?V:l?t.slice(0,n):t.slice(-n||t.length))(W(a[1]||['l',1])))(toT(ev(a[0])));
const part=(a,k)=>a.length!=1?V:(n=>h(n)?n:(n=Math.floor(n))<61||n>2958465?U:(d=>[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k])(new Date((n-25569)*864e5)))(toN(ev(a[0])));
const W=x=>(v=>h(v)?v:Math.trunc(v))(toN(ev(x)));
const F={
SUM:a=>{const x=nums(a);return h(x)?x:fin(x.reduce((s,n)=>s+n,0))},
AVERAGE:a=>{const x=nums(a);return h(x)?x:x.length?fin(x.reduce((s,n)=>s+n,0)/x.length):D},
MIN:a=>{const x=nums(a);return h(x)?x:x.length?Math.min(...x):0},
MAX:a=>{const x=nums(a);return h(x)?x:x.length?Math.max(...x):0},
COUNT:a=>{let n=0;for(const g of a){const q=rectOf(g);if(q){for(const v of cellsOf(q))if(N(v))n++;continue}const v=ev(g);if(N(v))n++;else if(B(v)||S(v)&&!h(toN(v)))n++}return n},
IF:a=>{if(a.length<2||a.length>3)return V;const c=toB(ev(a[0]));if(h(c))return c;return c?ev(a[1]):a.length==3?ev(a[2]):false},
VLOOKUP:a=>{if(a.length<3||a.length>4)return V;const v=ev(a[0]);if(h(v))return v;if(v==null)return K;const q=rectOf(a[1]);if(!q)return V;const c=W(a[2]);if(h(c))return c;const ap=a.length==4?toB(ev(a[3])):true;if(h(ap))return ap;if(c<1)return V;if(c>q[3]-q[1]+1)return R;const k=look(v,cellsOf(['g',q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?K:val(q[1]+c-1,q[2]+k)},
INDEX:a=>{if(a.length<2||a.length>3)return V;const q=rectOf(a[0]);if(!q)return V;let r=W(a[1]),c=1;if(h(r))return r;if(a.length==3){c=W(a[2]);if(h(c))return c}else if(q[2]==q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return V;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return R;return val(q[1]+c-1,q[2]+r-1)},
MATCH:a=>{if(a.length<2||a.length>3)return V;const v=ev(a[0]);if(h(v))return v;if(v==null)return K;const q=rectOf(a[1]);if(!q)return V;let t=a.length==3?W(a[2]):1;if(h(t))return t;t=Math.sign(t);if(q[2]!=q[4]&&q[1]!=q[3])return K;const k=look(v,cellsOf(q),t);return k<0?K:k+1},
CONCAT:a=>{let s='';for(const g of a){const q=rectOf(g);for(const v of q?cellsOf(q):[ev(g)]){const t=toT(v);if(h(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{if(a.length!=1)return V;const t=toT(ev(a[0]));return h(t)?t:t.length},
DATE:a=>{if(a.length!=3)return V;const[y,m,d]=a.map(W);if(h(y))return y;if(h(m))return m;if(h(d))return d;if(y<1900||y>9999)return U;const s=Date.UTC(y,m-1,d)/864e5+25569;return s>=61&&s<=2958465?s:U},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2)};
function bn(op,a,b){if(op=='&'){const s=toT(a),t=toT(b);return h(s)?s:h(t)?t:s+t}if('<=>=<><>'.includes(op)){if(h(a))return a;if(h(b))return b;const o=ord(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}const x=toN(a);if(h(x))return x;const y=toN(b);if(h(y))return y;if(op=='/')return y?fin(x/y):D;if(op!='^')return fin(op=='+'?x+y:op=='-'?x-y:x*y);if(x==0&&y<=0)return y?D:U;return(x**y)!=(x**y)?U:fin(x**y)}
function ev(n){switch(n[0]){case 'l':return n[1];case 'r':return val(n[1],n[2]);case 'g':return V;case 'm':return Q;case 'u':case 'p':{const x=toN(ev(n[1]));return h(x)?x:n[0]=='u'?-x||0:x/100}case 'f':return Object.hasOwn(F,n[1])?F[n[1]](n[2]):Q;default:return bn(n[1],ev(n[2]),ev(n[3]))}}
return fs.map(x=>x.ref+'\t'+fmt(val(x.c,x.r))+'\n').join('')}
for(const id of fs.readdirSync(I)){const cells=[];for(const ln of fs.readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n')){if(!ln)continue;const[ref,ct]=ln.split('\t'),f=ct[0]=='=';const rs=[],ast=f?parse(ct.slice(1),rs):null;cells.push({c:ref.charCodeAt(0)-64,r:+ref.slice(1),f,ast,rs,v:f?undefined:ct[0]=="'"?ct.slice(1):{TRUE:true,FALSE:false}[ct]??(/^-?\d+(\.\d+)?$/.test(ct)?+ct:ct),ref})}fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',run(cells))}
