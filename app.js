{
const $=s=>document.querySelector(s),F=Fiera,{CARDS,RIVALS,pick,rnd}=F,ABORT=Symbol();
const NIGHT=new Set([15,29,37]);
const art=c=>`art/c${String(c+1).padStart(2,'0')}.webp`,por=id=>`art/p-${id}.webp`,coin='<i class="coin"></i>';
const cardH=(c,dn='')=>`<div class="card ${dn}" data-c="${c}"><div class="in"><div class="f ${NIGHT.has(c)?'night':''}"><i style="background-image:url(${art(c)})"></i><em>${c+1}</em><b>${CARDS[c][0]}</b></div><div class="k"><i></i></div></div></div>`;
const el=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content.firstElementChild};
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('mf-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('mf-'+k,JSON.stringify(v))}catch{}}};
let M,G,run=0,auto=false,speed=1,phase='',nRiv=LS.get('n',5),rej=new Set(),talked=0;
window.MF={set speed(v){speed=v},get state(){return{M,G,phase}}};
const live=(p)=>{let me;return Promise.race([p,new Promise((_,r)=>{me=r;rej.add(r)})]).finally(()=>rej.delete(me))};
const sleep=ms=>live(new Promise(r=>setTimeout(r,ms/speed)));
const an=(e,k,d,o={})=>live(e.animate(k,{duration:RM?1:d/speed,easing:'cubic-bezier(.3,.7,.2,1)',fill:'both',...o}).finished.catch(()=>{}));
const P=id=>M.players.find(p=>p.id==id),me=()=>P('tu'),riv=()=>M.players.slice(1);
const nm=c=>CARDS[c][0];

// ---------- movimento
async function fly(c,from,to,{up=true,flip=false,d=520,spin=0,arc=40}={}){
  const e=el(cardH(c,up!=flip?'':'dn'));e.classList.add('fly');e.style.cssText+=`;--w:${to.width}px;left:${to.left}px;top:${to.top}px`;document.body.append(e);
  if(flip)requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.toggle('dn',!up)));
  const dx=from.left+from.width/2-to.left-to.width/2,dy=from.top+from.height/2-to.top-to.height/2,s=from.width/to.width;
  try{await an(e,[{transform:`translate(${dx}px,${dy}px) scale(${s}) rotate(${spin}deg)`},{transform:`translate(${dx*.4}px,${dy*.4-arc}px) scale(${(s+1)/2*1.08}) rotate(${-spin*.3}deg)`,offset:.55},{transform:'none'}],d)}finally{e.remove()}
}
const box=e=>e.getBoundingClientRect();
// la carta estratta viene in primo piano, poi si posa accanto al mazzo
async function reveal(c,A,B,late,mine){const w=Math.min(innerWidth*.52,innerHeight*.33,300),h=w/.645,x=(innerWidth-w)/2,y=innerHeight*.44-h/2,e=el(cardH(c,'dn'));e.classList.add('fly');e.style.cssText+=`;--w:${w}px;left:${x}px;top:${y}px`;document.body.append(e);
  const to=(r,k)=>`translate(${r.left+r.width/2-x-w/2}px,${r.top+r.height/2-y-h/2}px) scale(${r.width/w}) rotate(${k}deg)`;requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.remove('dn')));
  try{await an(e,[{transform:to(A,0)},{transform:'scale(1.04) rotate(-2deg)'}],auto?380:late?620:480,{easing:'cubic-bezier(.2,.9,.3,1.1)'});FX.sparks(x+w/2,y+h/2,mine?6:14);await an(e,[{transform:'scale(1.04) rotate(-2deg)'},{transform:'scale(1) rotate(1deg)'}],auto?260:mine||late?900:620,{easing:'ease-out'});await an(e,[{transform:'scale(1) rotate(1deg)'},{transform:to(B,0)}],280)}finally{e.remove()}}
const seat=id=>id=='tu'?$('#me img'):id=='pot'?$('#pot'):$(`.rv[data-p="${id}"] img`);
async function coins(a,b,n){const A=box(typeof a=='string'?seat(a):a),B=box(typeof b=='string'?seat(b):b),k=Math.min(12,2+Math.ceil(n/40));
  await Promise.all([...Array(k)].map(async(_,i)=>{const e=el('<i class="coin cn"></i>');document.body.append(e);const x0=A.left+A.width/2-9+rnd(-12,12),y0=A.top+A.height/2-9,x1=B.left+B.width/2-9,y1=B.top+B.height/2-9;try{await an(e,[{transform:`translate(${x0}px,${y0}px) scale(.4)`},{transform:`translate(${(x0+x1)/2+rnd(-50,50)}px,${Math.min(y0,y1)-rnd(10,60)}px) scale(1.2)`,offset:.5},{transform:`translate(${x1}px,${y1}px) scale(.7)`}],560,{delay:i*45/speed,easing:'ease-in-out'});Snd.coin(i)}finally{e.remove()}}));
  if(b=='pot'){$('#pot').classList.remove('hit');void $('#pot').offsetWidth;$('#pot').classList.add('hit')}}
const shown=new WeakMap();
function num(e,v){const a=shown.get(e)??v;shown.set(e,v);if(a==v||RM){e.textContent=v;return}const t0=performance.now();const f=t=>{if(shown.get(e)!=v)return;const k=Math.min(1,(t-t0)/500);e.textContent=Math.round(a+(v-a)*k);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}

// ---------- disegno dello stato
function rivals(){for(const p of riv()){const e=$(`.rv[data-p="${p.id}"]`),h=F.hand(G,p.id);num(e.querySelector('small b'),p.coins);e.querySelector('.m').innerHTML=h.map(c=>`<i data-c="${c}" style="background-image:url(${art(c)})"></i>`).join('');e.querySelector('.m').style.setProperty('--o',Math.max(9,18-(e.clientWidth-20)/Math.max(1,h.length-1))+'px')}}
function hand(){const h=F.hand(G,'tu'),H=$('#hand'),w=H.clientWidth,have={};H.querySelectorAll('.card').forEach(e=>h.includes(+e.dataset.c)?have[e.dataset.c]=e:e.remove());
  const cw=parseFloat(getComputedStyle(H.querySelector('.card')||H.appendChild(el('<div class="card" id="pr"></div>'))).width);$('#pr')?.remove();
  const st=Math.min(cw+8,(w-cw)/Math.max(1,h.length-1)),x0=(w-cw-st*(h.length-1))/2;
  h.forEach((c,i)=>{let e=have[c];if(!e){e=el(cardH(c));e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label','Vendi '+nm(c));H.append(e)}e.style.zIndex=i;const t=i-(h.length-1)/2;e.style.transform=`translate(${x0+i*st}px,${Math.abs(t)**1.6*.9}px) rotate(${t*(st<cw?1.6:.9)}deg)`});
  num($('#mc'),me().coins);
  $('#odds').textContent=phase=='draw'||phase=='last'?(h.length?`${h.length} ${h.length==1?'carta':'carte'} in gioco su ${G.alive.size}. Tocca per vendere`:'Sei senza carte: comprane una!'):''}
function prizes(){$('#prz').innerHTML=G.prizes.map((p,i)=>`<div class="pz" data-i="${i}">${cardH(p.card,p.open?'':'dn')}<span>${p.value}</span></div>`).join('')}
function all(){rivals();hand();num($('#pot b'),G.pot);$('#rd').textContent=`${M.round+1}/3`;$('#rd').setAttribute('aria-label','Manche '+(M.round+1)+' di 3')}
function say(t){$('#say').textContent=t;const m=$('#merc');m.classList.remove('talk');void m.offsetWidth;m.classList.add('talk')}
function bub(id,t,ms=1900){const e=$(`.rv[data-p="${id}"]`);if(!e)return;e.querySelector('.bub')?.remove();const b=el('<div class="bub"></div>');b.textContent=t;e.append(b);Snd.pop();setTimeout(()=>b.remove(),ms/Math.min(speed,2))}
const hot=id=>document.querySelectorAll('.rv').forEach(e=>e.classList.toggle('hot',e.dataset.p==id));

// ---------- scelte del giocatore
let actR=null;
const bar=h=>{$('#act').innerHTML=h};
const ask=h=>{bar(h);return live(new Promise(r=>actR=r))};
$('#act').onclick=e=>{const b=e.target.closest('[data-a]');if(b&&actR){Snd.pop();const r=actR;actR=null;r(b.dataset.a)}};
let shR=null;
const close=v=>{$('#sheet').hidden=true;const r=shR;shR=null;r?.(v)};
const sheet=(h,wire)=>live(new Promise(r=>{shR=r;const s=$('#sheet');s.innerHTML=`<div role="dialog" aria-modal="true">${h}</div>`;s.hidden=false;wire?.(s)}));
$('#sheet').onclick=e=>{const b=e.target.closest('[data-a]');if(b){Snd.pop();close(b.dataset.a)}else if(e.target.id=='sheet'&&!$('#sheet [data-must]'))close(null)};
addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#sheet').hidden&&!$('#sheet [data-must]'))close(null);if((e.key=='Enter'||e.key==' ')&&e.target.closest('#hand .card'))e.target.click()});

// ---------- passaggi di mano
async function pass(c,from,to,price){const a=$(`[data-c="${c}"]`,0)&&(from=='tu'?$(`#hand [data-c="${c}"]`):$(`.rv[data-p="${from}"] [data-c="${c}"]`)),A=box(a||seat(from));P(to).coins-=price;P(from).coins+=price;G.owner[c]=to;Snd.deal();
  const B=box(seat(to));rivals();hand();const n=to=='tu'?$(`#hand [data-c="${c}"]`):null;if(n)n.style.opacity=0;await sleep(20);
  await Promise.all([fly(c,A,n?box(n):B,{d:700,spin:12}),coins(to,from,price)]);if(n)n.style.opacity=''}
let busy=false;
async function buyFrom(id,c){const p=P(id),r=RIVALS[id];p.no??={};if(p.no[c]==G.pile.length){bub(id,'Di quella non parlo più.');return}
  const res=F.reserve(G,p);let q=Math.max(res,F.r5(res*rnd(1.1,1.4))),mine=Math.min(me().coins,F.r5(F.ev(G))),line=`${nm(c)}? Per meno di ${q} non se ne parla.`;
  for(let k=0;k<3;k++){const a=await sheet(`<div class="ng">${cardH(c)}<div><div class="hd"><img src="${por(id)}" alt=""><h2>${p.name}</h2></div><q>${line}</q><div class="st"><button id="lo" aria-label="Meno">−</button><output id="of">${mine}</output><button id="hi" aria-label="Più">+</button></div></div></div><p style="margin-top:12px">Hai ${me().coins} gettoni. In media questa carta ne vale ${Math.round(F.ev(G))}.</p><div class="btns"><button class="b" data-a="of">Offri</button><button class="b s" data-a="q" ${q>me().coins?'disabled':''}>Paga ${q}</button></div>`,s=>{const o=s.querySelector('#of'),st=d=>{mine=Math.max(5,Math.min(me().coins,mine+d*F.step(mine)));o.textContent=mine};s.querySelector('#lo').onclick=()=>st(-1);s.querySelector('#hi').onclick=()=>st(1)});
    if(!a)return;const pr=a=='q'?q:mine;if(pr>me().coins)return;
    if(pr>=res){bub(id,pick(r.yes));await pass(c,id,'tu',pr);p.no[c]=G.pile.length;return}
    if(pr<res*.6||k==2){bub(id,pick(r.no));p.no[c]=G.pile.length;return}
    q=Math.max(res,F.r5((q+pr)/2));line=`${pick(r.no)} Facciamo ${q}.`}}
async function sell(c,first){me().no??={};if(me().no[c]==G.pile.length){say('Quella l’avete appena trattata. Prima giriamo una carta!');return}
  let of=riv().map(p=>[p,F.bid(G,p)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3);if(first)of=[first];
  for(let k=0;k<2;k++){const a=await sheet(`<div class="ng">${cardH(c)}<div><h2>${first?first[0].name+' vuole la tua carta':'Chi compra?'}</h2><p>${phase=='last'?'È di sicuro un premio, ma quale?':`Restano ${G.alive.size} carte per 5 premi.`} In media vale ${Math.round(F.ev(G))}.</p></div></div>${of.map(([p,v])=>`<button class="of" data-a="${p.id}"><img src="${por(p.id)}" alt=""><span>Vendi a ${p.name}</span><b>${coin} ${v}</b></button>`).join('')||'<p>Nessuno ha abbastanza gettoni.</p>'}<div class="btns">${k||!of.length?'':'<button class="b" data-a="more">Chiedi di più</button>'}<button class="b s" data-a="no">Me la tengo</button></div>`);
    if(!a||a=='no'){me().no[c]=G.pile.length;return}
    if(a=='more'){of=of.flatMap(([p,v])=>Math.random()<.28/RIVALS[p.id].taste?(bub(p.id,'Allora niente.'),[]):[[p,Math.min(p.coins,F.r5(v*rnd(1,1.28)))]]).sort((x,y)=>y[1]-x[1]);continue}
    const[p,v]=of.find(x=>x[0].id==a);bub(a,pick(RIVALS[a].yes));await pass(c,'tu',a,v);me().no[c]=G.pile.length;(p.no??={})[c]=G.pile.length;return}}
const deal=async f=>{if(busy||(phase!='draw'&&phase!='last'))return;busy=true;try{await f()}catch(e){if(e!==ABORT)throw e}finally{busy=false}};
$('#hand').onclick=e=>{const k=e.target.closest('.card');if(k)deal(()=>sell(+k.dataset.c))};
$('#riv').onclick=e=>{const v=e.target.closest('.rv');if(!v)return;const id=v.dataset.p;deal(async()=>{const h=F.hand(G,id);const a=await sheet(`<div class="hd"><img src="${por(id)}" alt=""><div><h2>${P(id).name}</h2><p>${P(id).coins} gettoni. ${h.length?'Tocca la carta che vuoi comprare.':'Non ha più carte.'}</p></div></div><div class="gr">${h.map(c=>`<button data-a="${c}" aria-label="${nm(c)}">${cardH(c)}</button>`).join('')}</div>`);if(a!=null)await buyFrom(id,+a)})};

// ---------- fasi
async function auction(){phase='auction';for(let i=0;i<G.lots.length;i++){const L=G.lots[i],n=L.cards.length,left=G.lots.length-i;
  say(L.blind?`${n==1?'Una carta coperta':n+' carte coperte'}! Chi si fida del Mercante?`:n==1?`Ecco a voi: ${nm(L.cards[0])}! Quanto offrite?`:`${L.cards.map(nm).join(' e ')}, tutto insieme!`);
  $('#mid').innerHTML=`<div class="auc"><div class="lot n${n}">${L.cards.map(c=>cardH(c,'dn')).join('')}</div><div class="prc"></div></div>`;
  const cs=[...document.querySelectorAll('.lot .card')];cs.forEach((e,j)=>{an(e,[{transform:'translateY(-60vh) rotate(25deg)'},{transform:'none'}],600,{delay:j*110/speed});});Snd.deal();
  let price=0,who=null,out=false;const show=()=>{$('.prc').innerHTML=who?`<img src="${por(who)}" alt=""><span>${P(who).name}</span><b>${price}</b>`:`<img src="${por('mercante')}" alt=""><span>Lotto ${i+1} di ${G.lots.length}, si parte da</span><b>10</b>`;hot(who)};show();await sleep(650);
  if(!L.blind){cs.forEach(e=>e.classList.remove('dn'));Snd.flip();await sleep(500)}
  const mx=riv().map(p=>[p,F.lotMax(G,p,L)]);const nxt=()=>price?price+F.step(price):10;let bump=null,cnt=0;
  const raise=(id,v)=>{price=v;who=id;cnt=0;Snd.coin(Math.min(10,v/20));show();const q=$('.prc');q.animate([{transform:'scale(1.25)'},{transform:'none'}],{duration:260});btn()};
  const btn=()=>{if(out)return bar('');const a=nxt(),b=a+F.step(a)*3,no=who=='tu';bar(`<button class="b" data-a="a" ${no||a>me().coins?'disabled':''}>${no?'Sei in testa':`Offri ${a}`}</button><button class="b s" data-a="b" ${no||b>me().coins?'disabled':''}>${b}</button><button class="b s" data-a="p" ${no?'disabled':''}>Passo</button>`);
    actR=x=>{if(x=='p'){out=true;btn()}else{const v=x=='a'?nxt():nxt()+F.step(nxt())*3;if(v<=me().coins&&who!='tu')raise('tu',v)}bump?.()}};btn();
  while(cnt<3){let hit=false;await live(Promise.race([new Promise(r=>bump=()=>{hit=true;r()}),sleep((out?380:cnt?950:rnd(650,1250)))]));bump=null;if(hit)continue;
    const a=nxt(),w=mx.filter(([p,m])=>p.id!=who&&m>=a&&p.coins>=a);if(w.length&&Math.random()<(cnt==2?.55:.85)){raise(pick(w)[0].id,a);continue}
    cnt++;if(cnt<3||who)say(cnt==1?'E uno…':cnt==2?'E due…':'E tre! Aggiudicato!');Snd.tick(cnt)}
  actR=null;bar('');Snd.gavel();if(L.blind){cs.forEach(e=>e.classList.remove('dn'));Snd.flip()}
  if(who){const p=P(who);p.coins-=price;G.pot+=price;$('#stage').animate([{transform:'translateY(5px)'},{transform:'none'}],{duration:200});say(`Aggiudicato a ${who=='tu'?'voi':p.name} per ${price}!`);await coins(who,'pot',price);await sleep(L.blind?700:200);
    await Promise.all(cs.map(async(e,j)=>{await sleep(j*120);const A=box(e);e.style.visibility='hidden';await fly(L.cards[j],A,box(seat(who)),{d:600,spin:-15})}));L.cards.forEach(c=>G.owner[c]=who)}
  else{say('Nessuno? Se la tiene il banco!');await sleep(900)}
  hot(null);all();await sleep(250)}}

async function setup(){phase='deal';$('#prz').innerHTML='';$('#mid').innerHTML=`<div class="dk">${cardH(0,'dn').replace('class="card','class="deck card')}</div>`;bar('');
  G=F.newRound(M);const fin=G.pot;G.pot-=G.fees.reduce((a,f)=>a+f[1],0);const carry=G.pot;all();say(carry?`Riapre la fiera! Nel piatto ci sono già ${carry} gettoni del banco.`:M.round?'Si ricomincia! La quota sale, signori.':'Venghino, signori! Quota nel piatto e si danno le carte.');await sleep(500);
  await Promise.all(G.fees.map(([id,f])=>coins(id,'pot',f)));G.pot=fin;all();await sleep(300);
  const dk=$('.dk .card');const jobs=[];for(const[id,c]of G.deals){Snd.deal();const A=box(dk);if(id=='tu'){jobs.push((async()=>{const to=box(seat('tu'));await fly(c,A,{left:to.left+40,top:to.top-90,width:70,height:108},{d:380,flip:true,spin:-20});G.owner[c]=id;hand()})())}else jobs.push(fly(c,A,box(seat(id)),{up:false,d:380,spin:20}).then(()=>{G.owner[c]=id;rivals()}));await sleep(85)}
  await Promise.all(jobs);await sleep(400);say('Queste sono vostre. Il resto… all’asta!');await sleep(1300)}

async function placePrizes(){F.setPrizes(G);phase='prizes';$('#mid').innerHTML=`<div class="dk">${cardH(0,'dn').replace('class="card','class="deck card')}<u>40</u></div><div class="slot"></div>`;say('Mescolo il secondo mazzo… e nascondo cinque carte. Lì sotto ci sono i premi!');
  const d=$('.dk');for(let k=0;k<3;k++){Snd.deal();await an(d,[{transform:'none'},{transform:'translateX(-14px) rotate(-7deg)'},{transform:'translateX(14px) rotate(7deg)'},{transform:'none'}],300,{fill:'none'})}
  prizes();const pz=[...document.querySelectorAll('.pz')];pz.forEach(e=>e.style.opacity=0);for(let i=4;i>=0;i--){Snd.deal();const e=pz[i].querySelector('.card');await fly(0,box($('.dk .card')),box(e),{up:false,d:380,spin:30});pz[i].style.opacity=1;$('.dk u').textContent=35+i;const b=box(e);FX.sparks(b.left+b.width/2,b.top+b.height/2,10)}await sleep(400)}

async function oneDraw(){phase='flip';const c=F.draw(G),o=G.owner[c],mine=o=='tu',late=G.alive.size<14;$('.dk u').textContent=G.pile.length;const sl=$('.slot'),B=box(sl);sl.innerHTML='';
  if(late&&!auto){Snd.roll(.7);$('.dk').classList.add('shk');await sleep(700);$('.dk').classList.remove('shk')}
  Snd.flip();const it=reveal(c,box($('.dk .card')),B,late,mine);await sleep(auto?300:420);say(`${nm(c)}! ${CARDS[c][1]}`);await it;sl.innerHTML=cardH(c);
  const t=mine?$(`#hand [data-c="${c}"]`):o?$(`.rv[data-p="${o}"] [data-c="${c}"]`):null;
  if(mine){Snd.lose();$('#mine').animate([{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'none'}],{duration:130,iterations:3});t.style.zIndex=30;await an(t,[{transform:t.style.transform},{transform:t.style.transform+' translateY(-26px) scale(1.12)'}],260)}
  if(o&&!mine){hot(o);if(Math.random()<.22)bub(o,pick(RIVALS[o].lose),1300)}
  await sleep(auto?120:mine?200:260);
  if(t){const b=FX.burn(t,art(c),mine?1200:650);t.style.visibility='hidden';Snd.burn(mine);await Promise.all([live(b),mine||auto?0:sleep(500)])}else await sleep(400);
  hot(null);rivals();hand()}

async function chatter(){const ev=F.ev(G),h=F.hand(G,'tu').filter(c=>me().no?.[c]!=G.pile.length);talked++;
  if(h.length&&talked>3&&Math.random()<.2){const p=pick(riv().filter(p=>p.coins>ev)||[]);if(p&&Math.random()<RIVALS[p.id].buy+.2){const v=F.bid(G,p);if(v){talked=0;const c=pick(h);busy=true;try{hot(p.id);bub(p.id,`Ehi! ${v} per ${nm(c)}?`,2500);await sleep(900);await sell(c,[p,v])}finally{busy=false;hot(null)}return}}}
  if(Math.random()<.13){const s=pick(riv().filter(p=>F.hand(G,p.id).length)),b=pick(riv());if(s&&b!=s&&b.mood>s.mood){const v=F.r5(ev*(b.mood+s.mood)/2);if(b.coins>=v){const c=pick(F.hand(G,s.id));say(`${b.name} compra ${nm(c)} da ${s.name} per ${v}.`);await pass(c,s.id,b.id,v);await sleep(400)}}}}

async function drawing(){talked=0;phase='draw';hand();say('Ora si gira! Chi ha la carta che esce, la perde.');
  while(G.pile.length){phase='draw';hand();
    const B=()=>`<button class="b" data-a="go">Gira la carta</button><button class="b ${auto?'on':'s'}" data-a="auto">${auto?'Ferma':'Auto'}</button>`;let a=ask(B());
    if(auto)a=Promise.race([a,sleep(420).then(()=>'t')]);let r=await a;while(busy)await sleep(120);if(r=='auto'){auto=!auto;if(!auto)continue}else if(r=='t'&&!auto)continue;
    actR=null;bar(`<button class="b" disabled>Gira la carta</button><button class="b ${auto?'on':'s'}" data-a="auto">${auto?'Ferma':'Auto'}</button>`);actR=x=>{auto=!auto;$('#act [data-a=auto]').className='b '+(auto?'on':'s');$('#act [data-a=auto]').textContent=auto?'Ferma':'Auto'};
    await oneDraw();actR=null;if(G.pile.length){phase='draw';await chatter()}}
  auto=false;phase='last';hand();$('#mid').innerHTML=`<div class="lot">${[...G.alive].map(c=>`<div>${cardH(c)}</div>`).join('')}</div>`;const q=$('#mid .lot');q.style.cssText='flex-wrap:wrap;justify-content:center;gap:8px';q.querySelectorAll('.card').forEach((e,i)=>{e.style.setProperty('--w','min(17cqw,50cqh,130px)');const o=G.owner[+e.dataset.c];e.parentNode.insertAdjacentHTML('beforeend',`<div style="text-align:center;color:var(--paper);font-weight:700;font-size:14px;margin-top:4px;text-shadow:0 1px 4px #2c1732">${o?P(o).name.split(' ').pop():'Banco'}</div>`);an(e,[{transform:'scale(0) rotate(-20deg)'},{transform:'none'}],500,{delay:i*90/speed})});
  say('Le cinque superstiti! Quale sarà il primo premio?');await ask('<button class="b" data-a="go">Scopri i premi</button>');while(busy)await sleep(120);actR=null;bar('')}

async function finale(){phase='final';Snd.duck(true);$('#dim').classList.add('on');const won={},S=$('#spot'),N=['Primo premio','Secondo premio','Terzo premio','Quarto premio','Quinto premio'];
  for(let i=4;i>=0;i--){const z=G.prizes[i],o=G.owner[z.card],src=$(`.pz[data-i="${i}"] .card`);S.innerHTML=`<h2>${N[i]}</h2><div class="hold">${cardH(z.card,'dn')}</div><p class="w">${z.value} gettoni</p>`;const k=S.querySelector('.card'),B=box(k),A=box(src);src.style.visibility='hidden';
    await an(k,[{transform:`translate(${A.left+A.width/2-B.left-B.width/2}px,${A.top+A.height/2-B.top-B.height/2}px) scale(${A.width/B.width})`},{transform:'none'}],700);
    const d=i?900:2100;Snd.roll(d/1000);S.querySelector('.hold').className='hold shk';await sleep(d);S.querySelector('.hold').className='hold';k.classList.remove('dn');Snd.flip();await sleep(420);
    z.open=true;G.alive.delete(z.card);const x=B.left+B.width/2,y=B.top+B.height/2;FX.sparks(x,y,40);S.insertAdjacentHTML('afterbegin',i<2?'<div class="ry"></div>':'');
    S.querySelector('.w').textContent=o?(o=='tu'?`È tua! ${z.value} gettoni`:`Va a ${P(o).name}: ${z.value} gettoni`):`Era del banco: ${z.value} al prossimo piatto`;Snd.win(!i||o=='tu');
    if(o=='tu'){FX.confetti()}if(!i)for(let f=0;f<6;f++)setTimeout(()=>FX.firework(rnd(.1,.9)*innerWidth,rnd(.1,.5)*innerHeight),f*330);
    G.pot-=z.value;if(o){P(o).coins+=z.value;won[o]=(won[o]||0)+z.value;coins(k,o,z.value).catch(()=>{})}else M.carry+=z.value;await sleep(i?1500:3000);prizes();$(`.pz[data-i="${i}"] .card`).animate([{transform:'scale(1.4)'},{transform:'none'}],{duration:400});rivals();num($('#mc'),me().coins);num($('#pot b'),G.pot)}
  S.innerHTML='';$('#dim').classList.remove('on');Snd.duck(false);if(won[M.players[0].id])return won;const w=pick(Object.keys(won));if(w)bub(w,pick(RIVALS[w].win));return won}

async function results(start,won){const rank=[...M.players].sort((a,b)=>b.coins-a.coins),end=M.round==2,pos=rank.findIndex(p=>p.id=='tu')+1;
  if(end){LS.set('save',null);const s=LS.get('st',{g:0,w:0});s.g++;if(pos==1)s.w++;LS.set('st',s);if(pos==1){FX.confetti();Snd.win(true)}}
  const s=LS.get('st',{g:0,w:0});
  const a=await sheet(`<h2 data-must>${end?(pos==1?'La fiera è tua!':`Chiudi al ${pos}° posto`):won.tu?`Hai incassato ${won.tu}`:'Nessun premio, stavolta'}</h2><p>${end?`${rank[0].id=='tu'?'Nessuno':rank[0].name} ha ${rank[0].id=='tu'?'più gettoni di te':'più gettoni di tutti'}. Fiere vinte: ${s.w} su ${s.g}.`:`Classifica dopo la manche ${M.round+1}. La prossima quota è ${F.FEES[M.round+1]} gettoni.`}</p>${rank.map(p=>{const d=p.coins-start[p.id];return`<div class="of ${p.id=='tu'?'me':''}"><img src="${por(p.id)}" alt=""><span>${p.name}<br><i class="${d<0?'dn':'up'}">${d<0?'−':'+'}${Math.abs(d)}</i></span><b>${coin} ${p.coins}</b></div>`}).join('')}<div class="btns">${end?'<button class="b s" data-a="menu">Menu</button><button class="b" data-a="again">Nuova fiera</button>':'<button class="b" data-a="next">Prossima manche</button>'}</div>`);return a}

async function play(m){stop();const id=run;M=m;$('#home').hidden=true;$('#game').hidden=false;
  $('#riv').innerHTML=riv().map(p=>`<button class="rv" data-p="${p.id}"><img src="${por(p.id)}" alt=""><span>${p.name.split(' ').pop()}</span><small>${coin} <b>${p.coins}</b></small><div class="m"></div></button>`).join('');$('#hand').innerHTML='';
  try{while(M.round<3){LS.set('save',M);auto=false;const st=Object.fromEntries(M.players.map(p=>[p.id,p.coins]));M.players.forEach(p=>delete p.no);await setup();await auction();await placePrizes();await drawing();const won=await finale();const a=await results(st,won);if(a=='again')return play(F.newMatch(nRiv));if(a=='menu')return home();M.round++;}}
  catch(e){if(e!==ABORT)throw e}}
function stop(){run++;[...rej].forEach(r=>r(ABORT));rej.clear();actR=shR=null;busy=false;$('#sheet').hidden=true;$('#dim').classList.remove('on');$('#spot').innerHTML='';hot(null);Snd.duck(false)}

// ---------- copertina, regole, album
function home(){stop();$('#game').hidden=true;$('#home').hidden=false;$('#cont').hidden=!LS.get('save');const cs=F.shuffle(CARDS.map((_,i)=>i)).slice(0,5);$('#fan').innerHTML=cs.map(c=>cardH(c,'dn')).join('');
  [...$('#fan').children].forEach((e,i)=>{e.querySelector('.in').parentNode.style.zIndex=i;setTimeout(()=>e.style.transform=`rotate(${(i-2)*13}deg)`,250);setTimeout(()=>e.classList.remove('dn'),900+i*170)});$('#fan').className='';}
$('#fan').onclick=e=>{const k=e.target.closest('.card');if(!k)return;Snd.init();Snd.flip();k.classList.add('dn');setTimeout(()=>{const n=el(cardH(Math.floor(rnd(0,40)),'dn'));n.style.cssText=k.style.cssText;k.replaceWith(n);requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.remove('dn')))},520)};
const sel=()=>document.querySelectorAll('#nr button').forEach(b=>{b.classList.toggle('on',+b.dataset.n==nRiv);b.setAttribute('aria-pressed',+b.dataset.n==nRiv)});sel();
$('#nr').onclick=e=>{if(e.target.dataset.n){Snd.init();Snd.pop();nRiv=+e.target.dataset.n;LS.set('n',nRiv);sel()}};
$('#go').onclick=()=>{Snd.init();play(F.newMatch(nRiv))};$('#cont').onclick=()=>{Snd.init();const s=LS.get('save');if(s)play(s)};
const info=(h,w)=>sheet(h,w).catch(()=>{});
$('#rules').onclick=()=>info(`<h2>Come si gioca</h2><ol><li><b>Quota e carte.</b> Tutti versano la quota nel montepremi e ricevono alcune carte.</li><li><b>Asta.</b> Il Mercante vende le altre, anche coperte. Ogni gettone speso ingrossa il montepremi.</li><li><b>Premi.</b> Da un secondo mazzo identico nasconde cinque carte: valgono il 45, 25, 15, 10 e 5% del montepremi.</li><li><b>Si gira.</b> Le altre 35 si scoprono una a una: chi possiede la carta uscita la perde.</li><li><b>Contratta.</b> Tra una carta e l’altra tocca una tua carta per venderla, o un avversario per comprargliene una. Meno carte restano, più valgono.</li><li><b>Gran finale.</b> Chi ha in mano le cinque nascoste incassa. Dopo tre manche vince chi ha più gettoni.</li></ol><div class="btns"><button class="b" data-a="x">Ho capito</button></div>`);
const album=g=>info(`<h2>${g?'Le carte della manche':'Le quaranta carte'}</h2>${g?'<p>In grigio quelle già uscite; in alto a destra il proprietario.</p>':''}<div class="gr">${CARDS.map((_,c)=>`<div class="${g&&!G.alive.has(c)&&!G.prizes.some(p=>p.open&&p.card==c)?'out':''}" style="position:relative">${cardH(c)}${g&&G.owner[c]&&G.alive.has(c)?`<img class="ow" src="${por(G.owner[c])}" alt="${P(G.owner[c]).name}">`:''}</div>`).join('')}</div><div class="btns"><button class="b" data-a="x">Chiudi</button></div>`);
$('#album').onclick=()=>album();$('#reg').onclick=()=>{if(!G||shR||busy)return;busy=true;album(true).finally(()=>busy=false)};
$('#quit').onclick=async()=>{if(shR)return;const b=busy;busy=true;let a;try{a=await sheet('<h2>Lasci la fiera?</h2><p>Potrai riprendere dall’inizio di questa manche.</p><div class="btns"><button class="b s" data-a="no">Resto</button><button class="b" data-a="si">Torna al menu</button></div>')}catch{return}busy=b;if(a=='si')home()};
Snd.set(LS.get('snd',true));const sn=()=>$('#snd').classList.toggle('off',!Snd.on);sn();$('#snd').onclick=()=>{Snd.init();LS.set('snd',Snd.toggle());sn()};
const onrs=()=>{if(G&&!$('#game').hidden){hand();rivals()}};addEventListener('resize',onrs);
CARDS.forEach((_,c)=>{const i=new Image();i.src=art(c)});home();
}
