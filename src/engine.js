/* POKO 픽셀 공간 엔진 (디자인 캔버스의 Space 컴포넌트와 같은 코드) */

const ST_MIN=[0,1,6,16,31,50];
function stageOf(n){let s=0;for(let i=0;i<6;i++)if(n>=ST_MIN[i])s=i;return s;}
function resolveTime(t){if(t==='day'||t==='sunset'||t==='night')return t;const h=new Date().getHours();return(h>=6&&h<17)?'day':(h>=17&&h<19)?'sunset':'night';}
const SAMPLE=['민지','준호','서연','도윤','하은','지호','수아','예준','유나','시우','채원','현우','지민','태윤','소율','건우','다인','은찬','나연','우진','보라','하준','세아','로운','윤슬','이안','다온','라희','시온','가람','해솔','누리','별이','초롱','아라','마루','한결','단비','봄이','여름','가을','겨울','새봄','하람','온유','미르','슬기','빛나','다솜','나래','도담','소리','이슬','바다','하늘빛'];
const VERB={tree:'리본을 걸어줬어요',garden:'꽃을 심어줬어요',sky:'별을 띄워줬어요',bowl:'물고기를 선물했어요',island:'친구를 데려왔어요',village:'집을 지어줬어요'};
const OBJN={tree:'리본',garden:'꽃',sky:'별',bowl:'물고기',island:'나무와 동물',village:'작은 집'};
const BASE={k:'#3B2C4A',t:'#A0674B',T:'#6E4436',u:'#C98D62',g:'#6BCB77',G:'#3E9A5E',h:'#A8E890',p:'#FF9EC4',P:'#FFF3F8',f:'#FF6B6B',F:'#FFD6D6',s:'#7FDB6A',S:'#3E9A5E',a:'#7ED957',A:'#4FAE4B',b:'#B6F07E',d:'#B7795A',D:'#8A543F',e:'#D69A72',w:'#FFFFFF',W:'#DCE7FF',C:'#B9CCF5',m:'#FFE9A8',M:'#F2C46D',o:'#3B2C4A',c:'#FF9EB5',l:'#5CCB72',y:'#FFE066',v:'#C79BFF',B:'#5AA9FF',n:'#FFB347',x:'#FF6F91',z:'#FFE066',q:'#FFFFFF',Y:'#FFD24C',j:'#FFF6C9',Q:'#9AD6FF',K:'#C8EDFF',Z:'#79C1F2',L:'#FFE680'};
const OBJC=[['#FF7AA8','#D9487E'],['#FFC145','#E08E1B'],['#6EC6FF','#3B8FD6'],['#B892FF','#7E5BD6'],['#5EE0B5','#2BAE84'],['#FF9A5C','#D9652B']];
const SKY={day:['#8FD3FF','#A5DCFF','#BCE6FF','#D3EFFF','#E6F7FF','#F2FBFF'],sunset:['#7C83D6','#A98BD9','#E59CC4','#FFB3A0','#FFCB94','#FFE2A6'],night:['#1C1F4A','#24285C','#2D326E','#363C7F','#40478F','#4B529C']};
const TINT={sunset:['#FF8F6B',0.16],night:['#1E1B54',0.5]};
const SUN={day:{z:'#FFE066',Y:'#FFB830',j:'#FFF6C9'},sunset:{z:'#FFB070',Y:'#FF7F5B',j:'#FFE0B0'}};
const SPK={Y:'#FFD24C',j:'#FFFFFF'};
const RBW={'0':'#FF8FA3','1':'#FFB36B','2':'#FFE27A','3':'#8EE29B','4':'#7FC8FF','5':'#B79BFF'};
const SPROUT=['.kk.....kk.','kssk...kssk','ksssk.ksssk','.kSsskkssSk','..kSSkkSSk.','...kkSkk...','....kSk....','....kSk....'];
const MOUND=['..kdddddk..','.kdeddddDk.'];
const POKO1=['.....ll...','....lll...','....k.....','..kkkkkk..','.kmmmmmmk.','kmmmmmmmMk','kmommmomMk','kcmmkmmcMk','kmmmmmmmMk','.kMMMMMMk.','..kk..kk..'];
const POKO2=POKO1.slice(0,10).concat(['.kk....kk.']);
const BUTTER=['vv.vv','vykyv','.vkv.','..k..'];
const BIRD=['..kkk.','kBBoBn','.kBBBk','..kqk.','..k.k.'];
const FLS=[['x.x','xzx','.A.'],['.q.','qzq','.q.','.A.'],['v.v','.v.','.A.'],['p.p','ppp','.A.']];
const CL1=['.....CCCC.......','...CCwwwwCC.....','..CwwwwwwwwCCC..','.CwwwwwwwwwwwwC.','CwwwwwwwwwwwwwwC','CWWwwwwwwwwwWWWC','.CCWWWWWWWWWWCC.'];
const CL2=['...CCCC....','.CCwwwwCCC.','CwwwwwwwwwC','CWwwwwwwWWC','.CCCCCCCCC.'];
const RIBBON=['.kk.kk.','krrkrrk','krrRrrk','.kkRkk.','..krk..','.kr.rk.','.k...k.'];
const STARO=['..k..','.krk.','krwrk','.kRk.','k.k.k'];
const FISH=['R..rrr.','RRrrrkr','RRrrrrr','R..rrr.'];
const TREES_S=['..kkkkk..','.krrrrrk.','krPrrrrRk','krrrrrrRk','krrrrrRRk','.kRrrRRk.','..kkTkk..','...ktk...','...ktk...','..kttTk..'];
const BUNNY=['.k...k.','.kr.rk.','.krrrk.','krorork','krrcrrk','.kkkkk.'];
const CHICK=['...k...','..krk..','.krrrk.','krorrok','krrnrrk','.kkkkk.'];
const SHEEP=['.kkkkk.','kwwwwwk','kwrorwk','kwrrrwk','kwwwwwk','.k.k.k.'];
const HOUSE=['....k....','...krk...','..krrrk..','.krrrrrk.','kRRRRRRRk','.kwwwwwk.','.kLwdwLk.','.kwwdwwk.','.kkkkkkk.'];
const HEART=['.x.x.','xxxxx','xxxxx','.xxx.','..x..'];
const STAR5=['..Y..','YYjYY','.YjY.','.Y.Y.','Y...Y'];
const SPARK=['.j.','jYj','.j.'];
const SIGN=['kkkkkkkkk','kuuuuuuuk','kuTTuTTuk','kuuuuuuuk','kuTTTuuuk','kkkkkkkkk','...ktk...','...ktk...'];
const TELE=['......kk','....kkWk','..kkWWk.','kkWWkk..','.kk.k...','...k.k..','..k...k.'];
const CASTLE=['k.k...k.k','kWkkkkkWk','kWWWWWWWk','kWWkkkWWk','kWWk.kWWk','kkkk.kkkk'];
const CORAL=['p.p.p','.ppp.','..p..'];
const CHEST=['kkkkk','kYYYk','kkjkk','kYYYk','kkkkk'];
const WELL=['.kkkkk.','kxxxxxk','.k...k.','.k...k.','kWWWWWk','kWCWCWk','kkkkkkk'];
const TOWER=['....k....','...kxk...','..kxxxk..','.kxxxxxk.','kkkkkkkkk','.kwwwwwk.','.kwjjjwk.','.kwjkjwk.','.kwjjjwk.','.kwwwwwk.','.kwLwLwk.','.kwwwwwk.','.kwwwwwk.','.kwLwLwk.','.kwwwwwk.','.kwwdwwk.','.kwwdwwk.','.kkkkkkk.'];
const LAMP=['kLk','.k.','.k.','.k.','.k.'];
const BALLOON=['..kkk..','.kxxxk.','kxyxyxk','kxyxyxk','.kxxxk.','..kxk..','...k...','..kuk..','..kkk..'];
const SHOOT=['.....jj','...jj..','jjj....'];
const BUBL=['K.','.w'];
const BIG=[[24,21,12.5],[12,28,8.5],[36,28,8.5],[16,15,8.5],[32,14,8.5],[24,10,8]];
const TREES={1:{top:42,tw:2,b:[[24,35,6.5],[19,38,4.5],[29,38,4.5]]},2:{top:36,tw:4,b:[[24,27,10],[15,32,7],[33,32,7],[19,21,7.5],[30,20,7.5]]},3:{top:33,tw:4,b:BIG},4:{top:33,tw:5,b:BIG},5:{top:33,tw:6,b:BIG}};

function hx(c){c=c.replace('#','');return[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)];}
function mix(a,b,t){const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');}
function tintAll(o,tn){const r={};for(const k in o)r[k]=mix(o[k],tn[0],tn[1]);return r;}
function hstr(s){let h=7;for(let i=0;i<s.length;i++)h=(Math.imul(h,31)+s.charCodeAt(i))|0;return h>>>0;}
function rnd(seed){let s=(seed*2654435761)>>>0||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function G(w,h){const g=[];for(let y=0;y<h;y++)g.push(new Array(w).fill('.'));return g;}
function fm(m){return m.map(r=>r.split(''));}
function stamp(g,m,ox,oy){for(let y=0;y<m.length;y++)for(let x=0;x<m[y].length;x++){const c=m[y][x];if(c!=='.'&&g[oy+y]&&ox+x>=0&&ox+x<g[0].length)g[oy+y][ox+x]=c;}}
function shadow(g,pl,p){const out=[];for(let y=0;y<g.length;y++){const r=g[y];for(let x=0;x<r.length;x++){const c=r[x];if(c==='.')continue;const col=pl[c];if(col)out.push(+(x*p).toFixed(2)+'px '+(+(y*p).toFixed(2))+'px 0 '+col);}}return out.length?out.join(','):'none';}
function bounds(g){let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<g.length;y++)for(let x=0;x<g[y].length;x++)if(g[y][x]!=='.'){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}return x1<0?{x:0,y:0,w:1,h:1}:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};}
function shuffle(a,seed){const R=rnd(seed),o=a.slice();for(let i=o.length-1;i>0;i--){const j=Math.floor(R()*(i+1));const t=o[i];o[i]=o[j];o[j]=t;}return o;}
function pick(arr,n,dist,seed){const out=[];for(const p of shuffle(arr,seed)){if(out.length>=n)break;if(out.every(q=>Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]))>=dist))out.push(p);}return out;}
function outline(g,stopY){const H=g.length,W=g[0].length,k=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(g[y][x]!=='.')continue;const n=(yy,xx)=>yy>=0&&xx>=0&&yy<H&&xx<W&&g[yy][xx]!=='.'&&g[yy][xx]!=='k';if(n(y,x-1)||n(y,x+1)||n(y-1,x)||n(y+1,x))k.push([x,y]);}k.forEach(p=>{if(stopY==null||p[1]<stopY)g[p[1]][p[0]]='k';});return g;}

function buildTree(stage){
  const W=48,H=54,tr=G(W,H),can=G(W,H);
  const set=(g,x,y,c)=>{if(x>=0&&y>=0&&x<W&&y<H)g[y][x]=c;};
  if(stage===0){stamp(tr,SPROUT,19,43);stamp(tr,MOUND,19,51);return{trunk:tr,can,aura:null,anchors:[],perch:[],box:bounds(tr),minY:43};}
  const cf=TREES[stage],x0=24-Math.floor(cf.tw/2);
  for(let y=cf.top;y<H;y++){const ext=y===H-1?2:(y===H-2?1:0),L=x0-ext,R=x0+cf.tw-1+ext;for(let x=L;x<=R;x++)tr[y][x]=x===L?'u':(x===R?'T':'t');set(tr,L-1,y,'k');set(tr,R+1,y,'k');}
  for(let y=cf.top+2;y<H-2;y+=3){const x=x0+1+(y%Math.max(1,cf.tw-2));if(tr[y][x]==='t')tr[y][x]='T';}
  const info=[];
  for(let y=0;y<H;y++){const row=[];for(let x=0;x<W;x++){let best=null;for(const b of cf.b){const dx=x-b[0],dy=y-b[1],d=Math.sqrt(dx*dx+dy*dy);if(d<=b[2]){const dep=b[2]-d;if(!best||dep>best.dep)best={dep,nx:dx/b[2],ny:dy/b[2]};}}row.push(best);}info.push(row);}
  const F=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!!info[y][x];
  let minY=H,maxY=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!F(x,y))continue;if(y<minY)minY=y;if(y>maxY)maxY=y;const i=info[y][x];let c='g';
    if(i.ny>0.5||(i.ny>0.15&&(x+y)%2===0))c='G';else if(i.ny<-0.3&&i.nx<0.2&&(x*3+y*5)%7===0)c='h';
    if(!F(x,y-1))c='h';else if(!F(x,y+1)||!F(x+1,y))c='G';can[y][x]=c;}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!F(x,y)&&(F(x-1,y)||F(x+1,y)||F(x,y-1)||F(x,y+1)))can[y][x]='k';
  const inner=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(F(x,y)&&F(x-2,y)&&F(x+2,y)&&F(x,y-2)&&F(x,y+2)&&F(x+1,y+1))inner.push([x,y]);
  let blos=[];
  if(stage>=3){blos=pick(inner,stage===3?22:16,4,stage*7);for(const p of blos){const[x,y]=p;set(can,x,y,'P');set(can,x-1,y,'p');set(can,x+1,y,'p');set(can,x,y-1,'p');set(can,x,y+1,'p');}}
  if(stage>=4){const free=inner.filter(p=>blos.every(q=>Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]))>=3));const fr=pick(free,stage===4?14:12,4,99);const gd=stage===5;for(const p of fr){const[x,y]=p;set(can,x,y,gd?'j':'F');set(can,x+1,y,gd?'Y':'f');set(can,x,y+1,gd?'Y':'f');set(can,x+1,y+1,gd?'Y':'f');}}
  const cut=minY+(maxY-minY)*0.25;
  const cand=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(y>=cut&&F(x,y)&&F(x,y-1)&&F(x-1,y)&&F(x+1,y))cand.push([x,y]);
  const anchors=pick(cand,40,stage<=1?4:5,13);
  const top=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(can[y][x]==='k'&&F(x,y+1)&&y<=minY+3)top.push([x,y]);
  top.sort((a,b)=>a[0]-b[0]);
  const perch=top.length?[top[Math.floor(top.length*0.22)],top[Math.floor(top.length*0.78)]]:[];
  let aura=null;
  if(stage===5){aura=G(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(can[y][x]!=='.')continue;let near=false;for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++){const yy=y+dy,xx=x+dx;if(yy>=0&&xx>=0&&yy<H&&xx<W&&can[yy][xx]!=='.'){near=true;break;}}if(near)aura[y][x]='Y';}}
  return{trunk:tr,can,aura,anchors,perch,box:bounds(can),minY};
}

function buildGround(cols,rows,surf,stage){
  const R=rnd(11+stage),top=surf-2,H=rows-top,g=G(cols,H);
  const dens=[0.12,0.3,0.45,0.55,0.65,0.75][stage];
  const INS=[2,1,0,0,0,1,1,2,2,3,4,5,6,8,10,12,14,17,20,23,26,29];
  const L0=4,R0=cols-5;
  const shape=d=>{const ins=INS[d];if(ins===undefined)return null;const l=L0+ins,r=R0-ins;return l<=r?[l,r]:null;};
  const bare=x=>stage===0&&(Math.sin(x*0.45)+Math.sin(x*0.17+1))>0.7;
  for(let d=0;d<H-2;d++){const sh=shape(d);if(!sh)break;
    for(let x=sh[0];x<=sh[1];x++){const bx=bare(x);let c;
      if(d===0)c=bx?'e':'b';else if(d<3)c=bx?'d':(((x+d)%4===0)?'A':'a');else if(d===3)c=bx?'d':(x%2===0?'A':'a');
      else{const rv=R();c=rv<0.07?'D':(rv<0.12?'e':'d');const rel=(x-sh[0])/Math.max(1,sh[1]-sh[0]);if(rel>0.72)c=rv<0.3?'d':'D';else if(rel<0.18)c=rv<0.3?'d':'e';if(d>=16)c=rv<0.5?'D':'d';}
      g[d+2][x]=c;}}
  const s0=shape(0);
  for(let x=s0[0];x<=s0[1];x++){if(!bare(x)&&R()<dens){g[1][x]='a';if(R()<0.4)g[0][x]='b';}}
  return{g,top,L:s0[0],R:s0[1],bare};
}
function finishGround(gr,cols){const g=gr.g,H=g.length;outline(g);for(let x=gr.L+3;x<gr.R-3;x+=7){let y=H-1;while(y>2&&g[y][x]==='.')y--;const len=2+(x%3);for(let i=1;i<=len&&y+i<H;i++)g[y+i][x]=i===len?'a':'A';}return g;}
function circleGrid(r){const n=2*r+1,g=G(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const d=Math.hypot(x-r,y-r);if(d<=r+0.3)g[y][x]=d>r-0.9?'Y':'z';}g[r-1][r-2]='j';g[r-2][r-1]='j';g[r-1][r-1]='j';return g;}
function moonGrid(r,shift){const n=2*r+1,g=G(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const d=Math.hypot(x-r,y-r);if(d<=r+0.3)g[y][x]=d>r-0.9?'z':'j';if(Math.hypot(x-r-shift,y-r+shift*0.5)<=r-0.6)g[y][x]='.';}return g;}
function rainbowGrid(cols,cx,R){const g=G(cols,R);for(let y=0;y<R;y++)for(let x=0;x<cols;x++){const b=Math.floor(R-Math.hypot(x-cx,R-y));if(b>=0&&b<6)g[y][x]=String(b);}return g;}
function ringGrid(){const n=33,c=16,g=G(n,n);for(let k=0;k<8;k++){const a=k*Math.PI/4,x=Math.round(c+Math.cos(a)*13),y=Math.round(c+Math.sin(a)*13);g[y][x]='j';g[y-1][x]='Y';g[y+1][x]='Y';g[y][x-1]='Y';g[y][x+1]='Y';}return g;}
function giantFlower(stage){
  const sH=[0,8,12,16,19,22][stage],R=[0,2,3,4,4,5][stage],W=21,H=sH+2*R+3,g=G(W,H),cy=R+1;
  for(let y=0;y<=2*R+2;y++)for(let x=0;x<W;x++){const d=Math.hypot(x-10,y-cy);if(d<=R+0.4){g[y][x]=d<=R*0.45?(stage===5?'Y':'z'):((x<10&&y<cy)?'P':'p');}}
  if(stage===5)g[cy][10]='j';
  for(let y=2*R+2;y<H;y++){g[y][10]='a';g[y][11]='A';}
  const lf=(yy,dir)=>{for(let i=1;i<=3;i++){g[yy][dir>0?11+i:10-i]=i===3?'A':'a';}g[yy-1][dir>0?13:8]='a';};
  if(sH>=8){lf(2*R+2+Math.floor(sH*0.45),-1);lf(2*R+2+Math.floor(sH*0.7),1);}
  return outline(g);
}
function flowerMap(hv,h){const heads=[['.r.','rzr','.r.'],['r.r','.z.','r.r'],['rrr','rzr','rrr'],['r.r','rrr','.R.']];const m=heads[hv%4].slice();for(let i=0;i<h;i++)m.push(i===1&&h>=3?'aA.':(i===3?'.Aa':'.A.'));return m;}

function buildSlots(theme,cols,rows,surf,cx,gr,T,sx){
  const out=[];
  if(theme==='tree'){T.anchors.forEach(a=>out.push({kind:'ribbon',x:a[0]-3,y:a[1]-2,w:7,h:7,z:1,layer:'c'}));return out;}
  if(theme==='garden'){const rowsDef=[[2,4,30,0],[5,8,20,1],[9,12,10,2]];
    rowsDef.forEach(([h0,h1,z,off],ri)=>{for(let x=gr.L+1+off;x<=gr.R-3;x+=3){if(Math.abs(x+1-cx)<6)continue;if(x>=sx-2&&x<=sx+9)continue;const h=h0+((x*7+ri*3)%(h1-h0+1));out.push({kind:'flower',x,y:surf-(3+h),w:3,h:3+h,z,hv:(x*5+ri)%4,sh:h,fl:'pk-bob',du2:2.4+(x%3)*0.4,dl2:-(x%5)*0.3});}});
    return shuffle(out,21);}
  if(theme==='sky'){const cand=[];for(let y=3;y<surf-16;y++)for(let x=3;x<cols-8;x++){if(x>cols-20&&y<16)continue;cand.push([x,y]);}
    return pick(cand,40,6,31).map((p,i)=>({kind:'star',x:p[0],y:p[1],w:5,h:5,z:2,fl:'pk-tw',du2:2+(i%5)*0.45,dl2:-(i%7)*0.4}));}
  if(theme==='bowl'){const B=bowlGeom(cols,surf,cx),lv=[];for(let k=0;k<8;k++){const y=B.wl+2+Math.round(k*(B.cy+B.r-7-(B.wl+2))/7);const half=Math.floor(Math.sqrt(Math.max(0,B.r*B.r-Math.pow(y+2-B.cy,2))))-2;if(half>=6)lv.push({y,rx:cx-half+1,rw:2*half-1});}
    for(let i=0;i<30;i++){const L=lv[(i*3)%lv.length];const du=6+((i*37)%50)/10;out.push({kind:'fish',x:L.rx,y:L.y,w:7,h:4,rw:L.rw,z:20,mv:'pk-walk',fl:'pk-flip',du,dl:-((i*53)%90)/10,du2:du*2,dl2:-((i*53)%90)/10});}
    return out;}
  if(theme==='island'){const trees=[],ani=[],pond=x=>x+8>=cx+5&&x<=cx+15;
    for(let x=gr.L+1;x<=gr.R-9;x+=3){if(!pond(x))trees.push({kind:'tree',x,y:surf-10,w:9,h:10,z:12+(x%2),fl:'pk-sway',du2:3+(x%4)*0.5,dl2:-(x%3)});}
    for(let x=gr.L+2;x<=gr.R-9;x+=3){if(!pond(x))trees.push({kind:'tree',x,y:surf-13,w:9,h:10,z:8+(x%2),fl:'pk-sway',du2:3.4+(x%4)*0.5,dl2:-(x%3)});}
    for(let x=gr.L+3;x<=gr.R-7;x+=4){if(!pond(x)&&!(x>=sx-2&&x<=sx+9))ani.push({kind:['bunny','chick','sheep'][x%3],x,y:surf-6,w:7,h:6,z:30,fl:'pk-bob',du2:1.2+(x%4)*0.3,dl2:-(x%3)*0.4});}
    const st=shuffle(trees,41),sa=shuffle(ani,43);for(let i=0;i<Math.max(st.length,sa.length);i++){if(st[i])out.push(st[i]);if(sa[i])out.push(sa[i]);}return out;}
  if(theme==='village'){for(let r=4;r>=0;r--){const base=surf-3*r,lo=gr.L+1+3*r,hi=gr.R-9-3*r,off=(r%2)*4;
      for(let x=lo+off;x<=hi;x+=8){if(r===0&&(Math.abs(x+4-cx)<7||(x>=sx-2&&x<=sx+9)))continue;if(r>=3&&Math.abs(x+4-cx)<6)continue;out.push({kind:'house',x,y:base-9,w:9,h:9,z:10+(4-r)*6});}}
    return shuffle(out,51);}
  return out;
}
function bowlGeom(cols,surf,cx){const r=19;return{r,cy:surf-r+1,wl:Math.round(surf-r+1-r*0.48),top:Math.round(surf-r+1-r*0.74)};}
function buildBowl(cols,surf,cx,stage){
  const B=bowlGeom(cols,surf,cx),n=2*B.r+3,c=B.r+1,g=G(n,n),oy=B.cy-c,R=rnd(61);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const wy=y+oy;if(wy<B.top||wy>surf)continue;const d=Math.hypot(x-c,y-c);if(d>B.r)continue;
    let ch;if(d>B.r-1.2)ch='C';else if(wy===B.top)ch='C';else if(wy<B.wl)ch=(d>B.r-2.4&&x<c&&y<c)?'w':'.';else if(wy===B.wl)ch='K';else ch=(wy>B.cy+B.r*0.45&&(x+y)%2===0)?'Z':'Q';
    if(ch==='Q'&&d>B.r-2.6&&x<c-4&&wy<B.cy)ch='K';if(ch!=='.')g[y][x]=ch;}
  if(stage>=1){for(let y=0;y<n;y++)for(let x=0;x<n;x++){const wy=y+oy;if(wy>=B.cy+B.r-4&&wy<=surf&&g[y][x]!=='.'&&g[y][x]!=='C')g[y][x]=R()<0.25?'d':'e';}
    [c-12,c-7,c+9].forEach((sxw,i)=>{const len=6+i*2;for(let k=0;k<len;k++){const yy=c+B.r-5-k;const xx=sxw+((k>>1)%2);if(g[yy]&&g[yy][xx]&&g[yy][xx]!=='C')g[yy][xx]=k%3===0?'A':'a';}});}
  const bot=c+B.r-4;
  if(stage>=3)stamp(g,CASTLE,c+1,bot-6);
  if(stage>=4){stamp(g,CORAL,c-10,bot-3);stamp(g,CHEST,c+11,bot-5);}
  outline(g);
  return{g,ox:cx-c,oy,B};
}

function buildScene(theme,px,cols,rows,stage,time){
  if(theme==='sky')time='night';
  let pal=time==='day'?BASE:tintAll(BASE,TINT[time]);pal=Object.assign({},pal,{L:time==='night'?'#FFE680':pal.L});
  const surf=rows-26,cx=Math.floor(cols/2),land=theme!=='sky';
  const S=(g,x,y,pl,cls,du,dl,z)=>({x:+(x*px).toFixed(2),y:+(y*px).toFixed(2),p:px,sh:shadow(g,pl||pal,px),cls:cls||'',du:du||1,dl:dl||0,z:z||1});
  const bh=Math.ceil(rows/6)*px;
  const bands=SKY[time].map((c,i)=>({top:i*bh,h:bh,c}));
  const back=[];
  if(time==='night'){const sh=theme==='sky'?[1.3,2,3,4.5,6.5,99][stage]:2.2,mr=theme==='sky'&&stage>=3?5:4;
    if(theme==='sky'&&stage===5)back.push(S(circleGrid(7),cols-16,2,{Y:'rgba(255,240,170,0.35)',z:'rgba(255,240,170,0.2)',j:'rgba(255,240,170,0.2)'},'pk-aura',2.4));
    back.push(S(moonGrid(mr,sh),cols-14,4,{j:'#FFF6D0',z:'#F2E09A'}));
    const R=rnd(5),g1=G(cols,surf),g2=G(cols,surf);for(let i=0;i<26;i++){const x=Math.floor(R()*cols),y=Math.floor(R()*(surf-16));(i%2?g1:g2)[y][x]='j';}
    back.push(S(g1,0,0,{j:'#FFFFFF'},'pk-tw',2.6,0));back.push(S(g2,0,0,{j:'#FFFFFF'},'pk-tw',3.4,-1.2));
    if(theme==='sky'&&stage>=2){const g=G(cols,surf),Rm=rnd(9);for(let i=0;i<120;i++){const t=Rm();const x=Math.floor(t*cols),y=Math.floor(4+t*(surf-24)*0.9+(Rm()-0.5)*10);if(y>=0&&y<surf)g[y][x]='j';}back.push(S(g,0,0,{j:'rgba(255,255,255,0.4)'}));}
    if(theme==='sky'&&stage===5){const g=G(cols,20);for(let x=0;x<cols;x++){const b=6+Math.round(3*Math.sin(x/6));for(let k=0;k<4;k++)if(g[b+k])g[b+k][x]=k<2?'1':'2';}back.push(S(g,0,0,{'1':'rgba(120,255,200,0.32)','2':'rgba(170,140,255,0.28)'},'pk-aura',3));}
  }else{const day=time==='day';back.push(S(circleGrid(day?4:5),day?cols-13:cols-17,day?3:surf-22,SUN[time]));}
  if(stage===5&&land&&time!=='night')back.push(S(rainbowGrid(cols,cx,34),0,surf-34,RBW,'pk-rb'));
  const clouds=[S(fm(CL1),0,2,null,'pk-drift',95,-14),S(fm(CL2),0,10,null,'pk-drift',125,-70),S(fm(CL2),0,rows-7,null,'pk-drift',110,-40)];
  if(theme!=='sky')clouds.push(S(fm(CL1),0,6,null,'pk-drift',160,-118));
  const gr=buildGround(cols,rows,surf,stage);
  if(theme==='island'&&stage>=2){const g=gr.g;[[0,cx+6,cx+14],[1,cx+7,cx+13],[2,cx+8,cx+12]].forEach(([d,a,b])=>{for(let x=a;x<=b;x++)g[d+2][x]=d===0?((x%3)?'K':'Q'):(d===2?'Z':'Q');});for(let x=cx+6;x<=cx+14;x++){g[1][x]='.';g[0][x]='.';}}
  finishGround(gr,cols);
  const scene=[S(gr.g,0,gr.top)];
  const sx=theme==='tree'?cx-19:gr.L+1;
  if(theme==='village'){const g=G(cols,16);for(let k=1;k<=4;k++){const top=16-3*k,lo=gr.L+2+3*k,hi=gr.R-2-3*k;for(let y=top;y<16;y++)for(let x=lo;x<=hi;x++)if(g[y][x]==='.')g[y][x]=y===top?'b':((x+y)%5===0?'A':'a');}outline(g,16);for(let x=0;x<cols;x++)if(g[15][x]==='k')g[15][x]='.';scene.push(S(g,0,surf-16,null,'',1,0,2));}
  if(theme==='sky'){const g=G(26,12);for(let y=0;y<12;y++)for(let x=0;x<26;x++){if(Math.hypot(x-13,(y-12)*1.6)<=12.5)g[y][x]=y<=2||Math.hypot(x-13,(y-12)*1.6)>11.5?'b':((x+y)%4===0?'A':'a');}outline(g,12);scene.push(S(g,cx-24,surf-11,null,'',1,0,2));scene.push(S(fm(TELE),cx-14,surf-17,null,'',1,0,3));}
  if(land&&theme!=='garden'&&theme!=='village'){const fN=[1,3,5,8,10,13][stage],Rf=rnd(31),fl=[];
    for(let t=0;t<400&&fl.length<fN;t++){const x=gr.L+1+Math.floor(Rf()*(gr.R-gr.L-3));if(Math.abs(x+1-cx)<8&&theme==='tree')continue;if(x>=sx-2&&x<=sx+10)continue;if(theme==='island'&&x>=cx+5&&x<=cx+15)continue;if(fl.some(v=>Math.abs(v-x)<4))continue;fl.push(x);}
    fl.forEach((x,i)=>{const m=FLS[i%4];scene.push(S(fm(m),x,surf-m.length,null,'pk-bob',1.6+(i%3)*0.3,-i*0.37,3));});}
  if(theme==='garden'&&stage>=1){const g=G(8,4);for(let x=0;x<8;x++){g[1][x]='u';if(x%2===0){g[0][x]='u';g[2][x]='u';g[3][x]='T';}}outline(g);scene.push(S(g,gr.R-8,surf-4,null,'',1,0,35));}
  const canopy=[];let T=null,tree=null,center=null;
  if(theme==='tree'){T=buildTree(stage);const tox=cx-24,toy=surf+1-53;scene.push(S(T.trunk,tox,toy,null,'',1,0,4));
    if(T.aura)canopy.push(S(T.aura,0,0,{Y:'rgba(255,214,102,0.5)'},'pk-aura',2,0));canopy.push(S(T.can,0,0));
    if(stage===5)canopy.push(S(fm(STAR5),22,T.minY-6,SPK,'pk-tw',1.8,0));
    if(stage>=3)T.perch.slice(0,stage>=4?2:1).forEach((pt,i)=>canopy.push(S(fm(BIRD),pt[0]-3,pt[1]-5,null,'pk-bob',1.4+i*0.5,-i*0.3)));
    tree={x:tox*px,y:toy*px,w:48*px,h:54*px};center={x:tox*px+T.box.x*px,y:toy*px+T.box.y*px,w:T.box.w*px,h:T.box.h*px};}
  else if(theme==='garden'){if(stage===0){const g=G(11,10);stamp(g,SPROUT,0,0);stamp(g,MOUND,0,8);scene.push(S(g,cx-5,surf-8,null,'',1,0,25));center={x:(cx-5)*px,y:(surf-8)*px,w:11*px,h:10*px};}
    else{const g=giantFlower(stage),H=g.length;scene.push(S(g,cx-10,surf-H+1,null,stage===5?'pk-bob':'',2.2,0,25));center={x:(cx-10)*px,y:(surf-H+1)*px,w:21*px,h:H*px};}}
  else if(theme==='bowl'){const bw=buildBowl(cols,surf,cx,stage);scene.push(S(bw.g,bw.ox,bw.oy,null,'',1,0,15));center={x:bw.ox*px,y:(bw.B.top)*px,w:bw.g.length*px,h:(surf-bw.B.top)*px};}
  else if((theme==='island'||theme==='village')&&stage===0){const g=G(11,10);stamp(g,SPROUT,0,0);stamp(g,MOUND,0,8);scene.push(S(g,cx-5,surf-8,null,'',1,0,25));}
  if(theme==='village'){if(stage>=1)scene.push(S(fm(WELL),cx-3,surf-7,null,'',1,0,45));if(stage>=2){scene.push(S(fm(LAMP),cx-9,surf-5,null,'',1,0,44));scene.push(S(fm(LAMP),cx+7,surf-5,null,'',1,0,44));}
    if(stage>=3)scene.push(S(fm(TOWER),cx-4,surf-12-TOWER.length+1,null,'',1,0,8));
    if(stage===5){const g=G(cols,8),cl=['x','y','B','v','a'];for(let x=gr.L+3;x<=gr.R-3;x++){const t=(x-gr.L-3)/(gr.R-gr.L-6),y=Math.round(4*Math.sin(Math.PI*t));g[y][x]='k';if(x%3===0&&g[y+1]){g[y+1][x]=cl[x%5];if(g[y+2])g[y+2][x]=cl[x%5];g[y+1][x+1]=cl[x%5];}}scene.push(S(g,0,surf-32,null,'',1,0,9));}
    center={x:(cx-12)*px,y:(surf-30)*px,w:24*px,h:30*px};}
  if(theme==='island'){if(stage>=3){scene.push(S(fm(['KQ','QK','KQ','QK','KQ','QK','KQ','QK','KQ','QK','KQ','QK','KQ','QK']),gr.R+1,surf+1,null,'pk-fa',1.2,0,1));scene.push(S(fm(['QK','KQ','QK','KQ','QK','KQ','QK','KQ','QK','KQ','QK','KQ','QK','KQ']),gr.R+1,surf+1,null,'pk-fb',1.2,0,1));}
    center={x:(cx-20)*px,y:(surf-14)*px,w:40*px,h:14*px};}
  if(theme==='sky')center={x:(cx-24)*px,y:6*px,w:48*px,h:(surf-20)*px};
  const fliers=[],ni=time==='night';
  const bN=ni||!land?0:(theme==='garden'?[0,1,2,3,4,5]:[0,0,1,2,3,3])[stage];const bp=[[cx-20,surf-30],[cx+14,surf-22],[cx-8,surf-40],[cx+20,surf-34],[cx-26,surf-18]];
  for(let i=0;i<bN;i++)fliers.push({x:+(bp[i][0]*px).toFixed(2),y:+(bp[i][1]*px).toFixed(2),w:5*px,sh:shadow(fm(BUTTER),pal,px),cls:i%2?'pk-fly2':'pk-fly1',inner:'pk-flap',du:9+i*2,dl:-i*2.3});
  if(stage>=2&&!ni&&land)fliers.push({x:0,y:6*px,w:6*px,sh:shadow(fm(BIRD),pal,px),cls:'pk-cross',inner:'pk-bob',du:28,dl:-6});
  if(stage>=4&&(theme==='island'||theme==='village'))fliers.push({x:0,y:14*px,w:9*px,sh:shadow(fm(BALLOON),pal,px),cls:'pk-cross',inner:'pk-bob',du:46,dl:-20});
  if(theme==='sky'&&stage>=1){fliers.push({x:(cols-10)*px,y:4*px,w:7*px,sh:shadow(fm(SHOOT),{j:'#FFFFFF'},px),cls:'pk-shoot',inner:'',du:7,dl:-1});if(stage>=4)fliers.push({x:(cols-24)*px,y:2*px,w:7*px,sh:shadow(fm(SHOOT),{j:'#FFF2A8'},px),cls:'pk-shoot',inner:'',du:9,dl:-5});}
  if(theme==='bowl'&&stage>=2){for(let i=0;i<5;i++)fliers.push({x:(cx-12+i*6)*px,y:(surf-6)*px,w:2*px,sh:shadow(fm(BUBL),pal,px),cls:'pk-rise',inner:'',du:3+i*0.5,dl:-i*0.8});}
  const Rg=rnd(77),flies=[],sparks=[];
  if(ni){const n=(theme==='sky'?[3,5,7,9,12,16]:[1,2,4,6,9,14])[stage];for(let i=0;i<n;i++)flies.push({x:+(Math.round(gr.L+2+Rg()*(gr.R-gr.L-4))*px).toFixed(2),y:+(Math.round(surf-24+Rg()*22)*px).toFixed(2),s:px,c:'#FFF59A',g:px*2,du:(3+Rg()*3).toFixed(2),dl:(-Rg()*4).toFixed(2)});}
  if(stage===5)for(let i=0;i<9;i++)sparks.push(S(fm(SPARK),cx-22+Rg()*42,surf-40+Rg()*34,SPK,'pk-tw',(1.6+Rg()*1.6).toFixed(2),(-Rg()*2).toFixed(2),55));
  scene.push(...sparks);
  const slots=buildSlots(theme,cols,rows,surf,cx,gr,T,sx);
  return{W:+(cols*px).toFixed(2),H:+(rows*px).toFixed(2),surf,pal,bands,back,clouds,scene,canopy,fliers,flies,slots,tree,center:center||{x:0,y:0,w:cols*px,h:rows*px},
    signX:+(sx*px).toFixed(2),signY:+((surf-7)*px).toFixed(2),signSh:shadow(fm(SIGN),pal,px),
    walkL:+((gr.L+2)*px).toFixed(2),walkT:+((surf-11)*px).toFixed(2),walkW:+(Math.max(10,gr.R-gr.L-4)*px).toFixed(2),
    poko1:shadow(fm(POKO1),pal,px),poko2:shadow(fm(POKO2),pal,px),heart:shadow(fm(HEART),pal,px),ring:shadow(ringGrid(),SPK,px)};
}
function objSprite(sc,slot,ci,px){const c=OBJC[ci],pl=Object.assign({},sc.pal,{r:c[0],R:c[1]});let m;
  switch(slot.kind){case'ribbon':m=RIBBON;break;case'flower':m=flowerMap(slot.hv,slot.sh);break;case'star':m=STARO;pl.k='rgba(0,0,0,0)';pl.w='#FFFFFF';break;case'fish':m=FISH;break;case'tree':m=TREES_S;break;case'bunny':m=BUNNY;break;case'chick':m=CHICK;break;case'sheep':m=SHEEP;break;default:m=HOUSE;}
  return shadow(fm(m),pl,px);}


export { ST_MIN, stageOf, resolveTime, SAMPLE, VERB, OBJN, OBJC, hstr, buildScene, objSprite, fm, shadow, POKO1, RIBBON, STARO, FISH, TREES_S, BUNNY, HOUSE, flowerMap };

