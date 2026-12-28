// Regole e IA del Mercante in fiera: nessun accesso alla pagina, così il motore è riusabile (es. multigiocatore).
const Fiera = (() => {
  const CARDS = [
    ['Rosa','Bella è bella. Ma punge il portafogli.'],['Uva','Un grappolo di speranze, pigiato.'],['Mele','Una mela al giorno toglie il premio di torno!'],
    ['Limoni','Che faccia! Pare che l’abbiate morso voi.'],['Ciliegie','Una tira l’altra… e questa tira le cuoia.'],['Melagrana','Tanti chicchi, zero quattrini.'],
    ['Funghi','Spuntano di notte, spariscono di giorno.'],['Carote','Dicono faccia bene alla vista. Vedete? Persa.'],['Girasole','Si è girato dall’altra parte.'],
    ['Tulipani','Direttamente dall’Olanda, dritti nel fuoco.'],['Fiori','Un mazzo per consolare il proprietario.'],['Quadrifoglio','E poi dicono che porta fortuna!'],
    ['Canguro','Salta! Salta anche lui!'],['Gallo','Ha cantato troppo presto.'],['Gatto','Gliene restano sei, di vite.'],['Civetta','L’aveva visto arrivare, lei.'],
    ['Pesce','Chi dorme non piglia pesci. Nemmeno chi è sveglio.'],['Farfalla','Leggera leggera… volata via.'],['Coccinella','Sette punti e neanche un gettone.'],
    ['Elefante','Lui se lo ricorderà a lungo.'],['Cigno','Ecco il suo ultimo canto.'],['Volpe','Furba sì, ma non abbastanza.'],['Tartaruga','È arrivata tardi, poverina.'],
    ['Chiocciola','Casa sua se la porta. Il premio no.'],['Balena','Un buco nell’acqua, e che buco!'],['Pinguino','Vestito a festa per niente.'],['Mongolfiera','Signori, si è sgonfiata.'],
    ['Veliero','Affondato con tutto il carico!'],['Faro','Spento. Buonanotte ai naviganti.'],['Lanterna','Un soffio ed è buio.'],['Orologio','Tempo scaduto!'],['Chitarra','Musica finita, amici.'],
    ['Ombrello','Piove sempre sul bagnato.'],['Trottola','Gira, gira… è cascata.'],['Campana','Sentite per chi suona?'],['Treno','Partito. In perfetto orario, stavolta.'],
    ['Mulino','Acqua passata non macina più.'],['Luna','Tramontata, che malinconia.'],['Castello','Era di carte, dopotutto.'],['Corona','Il re è nudo!']
  ];
  // taste: quanto valuta le carte · hard: quanto tira sul prezzo · buy: voglia di trattare
  const RIVALS = {
    carmela:{name:'Zia Carmela',taste:1.0,hard:1.3,buy:.5,yes:['Affare fatto, tesoro.','E va bene, prendila.'],no:['Ma mi hai presa per scema?','A quel prezzo ci compro le caramelle.'],win:['Lo sapevo, lo sapevo!'],lose:['Mannaggia!']},
    pigna:{name:'Dottor Pigna',taste:.85,hard:1.15,buy:.35,yes:['I conti tornano. Accetto.','Statisticamente ragionevole.'],no:['La probabilità non è un’opinione.','Rifaccia i calcoli.'],win:['Come da previsioni.'],lose:['Un’anomalia.']},
    nico:{name:'Nico',taste:1.4,hard:1.05,buy:.9,yes:['Andata!','Evvai, ci sto!'],no:['Naaa, troppo poco!','Dai, seriamente?'],win:['Siiì! Visto? Visto?'],lose:['Nooo, la mia preferita!']},
    contessa:{name:'La Contessa',taste:1.25,hard:1.5,buy:.6,yes:['Gliela concedo.','Sia. Mi ha stancata.'],no:['Mi offende.','Il mio maggiordomo offre di più.'],win:['Naturalmente.'],lose:['Che volgarità.']},
    barba:{name:'Capitan Barba',taste:1.1,hard:1.2,buy:.7,yes:['Mano al timone, affare fatto!','Portala via, marinaio.'],no:['Ti butto a mare!','Con quella cifra? Vento contrario.'],win:['Tesoro in vista!'],lose:['Uomo in mare!']}
  };
  const SHARE=[.45,.25,.15,.1,.05], START=1000, FEES=[100,150,200];
  const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
  const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const r5=n=>Math.max(5,Math.round(n/5)*5);
  const DEAL={4:[7,[1,2,1,2,3,3]],5:[6,[1,2,1,2,1,3]],6:[5,[1,2,1,2,1,3]]};
  const newMatch=n=>({round:0,carry:0,players:[{id:'tu',name:'Tu',coins:START},...shuffle(Object.keys(RIVALS)).slice(0,n).map(id=>({id,name:RIVALS[id].name,coins:START}))]});
  function newRound(m){
    const N=m.players.length,[each,lots]=DEAL[N],deck=shuffle(CARDS.map((_,i)=>i));
    const g={pot:m.carry,owner:Array(40).fill(null),deals:[],lots:[],prizes:[],pile:[],alive:new Set(CARDS.keys()),fees:[]};m.carry=0;
    m.players.forEach(p=>{const f=Math.min(p.coins,FEES[m.round]||200);p.coins-=f;g.pot+=f;g.fees.push([p.id,f]);if(p.id!='tu'){const r=RIVALS[p.id];p.mood=r.taste*rnd(.85,1.2)}});
    for(let k=0;k<each;k++)for(const p of m.players)g.deals.push([p.id,deck.pop()]);
    lots.forEach((n,i)=>g.lots.push({cards:deck.splice(-n),blind:i>=lots.length-1||(i==3)}));
    return g;
  }
  function setPrizes(g){
    const second=shuffle([...g.alive]);const cs=second.splice(0,5);let left=g.pot;
    g.prizes=SHARE.map((s,i)=>({card:cs[i],value:i?r5(g.pot*s):0,open:false}));g.prizes[0].value=left-g.prizes.slice(1).reduce((a,p)=>a+p.value,0);g.pile=second;
  }
  const draw=g=>{const c=g.pile.pop();g.alive.delete(c);return c};
  const ev=g=>(g.prizes.length?g.prizes.reduce((a,p)=>a+(p.open?0:p.value),0):g.pot*1.35)/g.alive.size;
  const val=(g,p)=>ev(g)*(p.mood||1);
  const lotMax=(g,p,lot)=>Math.min(p.coins*.4,val(g,p)*lot.cards.length*rnd(.75,1.45)*(lot.blind?.95:1));
  const step=n=>n<60?5:n<200?10:20;
  const reserve=(g,p)=>r5(val(g,p)*RIVALS[p.id].hard*rnd(.85,1.05)*(p.coins<100?.85:1));
  const bid=(g,p)=>{const v=r5(val(g,p)*rnd(.68,1.08));return p.coins>=v?v:0};
  const hand=(g,id)=>g.owner.flatMap((o,c)=>o==id&&g.alive.has(c)?[c]:[]);
  return{CARDS,RIVALS,FEES,START,rnd,pick,shuffle,r5,newMatch,newRound,setPrizes,draw,ev,val,lotMax,step,reserve,bid,hand};
})();
