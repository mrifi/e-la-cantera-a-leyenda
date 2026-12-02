const E=require('./logic.js');
function bestOffer(g,offs,st){
  if(st==='random')return offs[Math.floor(Math.random()*offs.length)];
  const sc=o=>o.t*10+(o.role==='titular'?6:o.role==='rotacion'?3:-12)+(o.ucl>.5?4:0)+Math.log10(o.sal+1);
  return offs.slice().sort((a,b)=>sc(b)-sc(a))[0];
}
function curScore(g){const c=E.club(g.club),r=E.role(g);return c.t*10+(r==='titular'?6:r==='rotacion'?3:-12)+(c.ucl>.5?4:0)+Math.log10(g.salary+1)}
function manage(g,st){
  if(st==='random'){if(Math.random()<.3){const s=E.STAFF[Math.floor(Math.random()*7)];E.hireStaff(g,s.id,E.maxStaff(g))}if(Math.random()<.1)E.setCasa(g,Math.min(4,g.casa+1));if(Math.random()<.08)E.buyCoche(g,Math.min(4,g.coche+1));return}
  const order=['fis','tir','psi','age','nut','fio','cm'];
  for(const id of order){const L=E.maxStaff(g);if(g.staff[id]<L&&g.money>E.STAFF_COST[L]*1.5+E.upkeep(g))E.hireStaff(g,id,L)}
  const inc=g.salary+E.sponsorship(g);
  for(let i=4;i>g.casa;i--){if(E.CASA[i].c<inc*.08&&g.money>E.CASA[i].c){E.setCasa(g,i);break}}
  if(!g.familia&&g.money>E.FAMILY_PRICE*3)E.buyFamily(g);
  const spare=g.money-(E.staffCost(g)+E.upkeep(g))*1.5;if(spare>20000)E.fondoIn(g,Math.round(spare*.5));
}
function play(st){const g=E.newGame('',st==='random'?E.NATIONS[Math.floor(Math.random()*10)].id:'es');
  while(!g.over){
    manage(g,st);
    const seg=E.makeWheel()[Math.floor(Math.random()*8)];let r=E.resolveSeg(g,seg);
    if(r.opts){let o;
      if(st==='random')o=r.opts[Math.floor(Math.random()*r.opts.length)];
      else{const id=seg.id;o=r.opts[{party:1,agent:1,youtube:g.fama>60?1:0,lujo:1,friendbiz:1,saudi:1,loan:0,extra:g.tiro<g.fisico?0:1,injury:0,penalti:E.penP(g,0)>.6?0:1}[id]||0]}
      if(o.need&&g.money<o.need)o=r.opts[r.opts.length-1];
      o.go(g,o.pen?E.chance(E.penP(g,0)):undefined)}
    if(g.pendingMarket){const offs=g.pendingMarket;g.pendingMarket=null;const o=bestOffer(g,offs,st);if(st==='random'?Math.random()<.5:o&&(o.t*10+(o.role==='titular'?6:o.role==='rotacion'?3:-12))>curScore(g)-Math.log10(g.salary+1))E.sign(g,o)}
    const h=E.endHalf(g);
    if(h.winter&&st!=='random'){const o=bestOffer(g,h.winter,st);if(o&&o.t>E.lvl(g)&&o.role!=='suplente')E.sign(g,o)}
    if(h.season){const s=h.season;g._season=s;
      for(const f of s.finals){const F=E.makeFinal(g,f);
        while(F.step<F.moments.length){const mo=F.moments[F.step];let oi=st==='random'?Math.floor(Math.random()*mo.opts.length):mo.opts.reduce((bi,o,i,a)=>o.p>a[bi].p?i:bi,0);E.playMoment(g,F,oi)}
        const sc=E.finalScore(F);let won=sc.us>sc.them;
        if(sc.us===sc.them){const so=E.shootout(F);let o=so.ours.filter(x=>x).length,t=so.theirs.filter(x=>x).length;const take=st==='random'?Math.random()<.5:E.penP(g,2)>.7;const fifth=E.chance(take?E.penP(g,2):.72);o+=fifth;won=o>t||(o===t&&Math.random()<.5)}
        E.finishFinal(g,F,won)}
      const c=E.seasonClose(g,s);
      if(c.offers.length){const o=bestOffer(g,c.offers,st);
        if(c.mustMove)E.sign(g,o);else if(st==='random'?Math.random()<.5:(o.t*10+(o.role==='titular'?6:o.role==='rotacion'?3:-12)+(o.ucl>.5?4:0))>(curScore(g)-Math.log10(g.salary+1)))E.sign(g,o)}
      if(c.canRetire&&!g.over){if(st==='random'?Math.random()<.2:E.media(g)<76)E.retire(g)}
    }
  }return g}
for(const st of ['smart','random']){const N=4000,rk=Array(7).fill(0);let m=0,c=0,b=0,goals=0,mx=0,pat=0,broke=0,age=0;const pats=[];
  for(let i=0;i<N;i++){const g=play(st);rk[E.rank(g)]++;m+=g.t.mundial>0;c+=g.t.champions>0;b+=g.t.balon>0;goals+=g.goals;mx+=Math.max(...g.mediaHist);pats.push(E.patrimonio(g));broke+=E.tags(g).includes('Arruinado');age+=g.age}
  pats.sort((a,b)=>a-b);const p=x=>(x/N*100).toFixed(1);
  console.log(st.padEnd(6),'rank%',rk.map(p).join(' '),'| ningun grande',p(rk[0]+rk[1]+rk[2]+rk[3]),'| WC',p(m),'UCL',p(c),'BdO',p(b),'| goles',Math.round(goals/N),'mediaMax',Math.round(mx/N),'| patri med',E.fmt(pats[N/2]),'arruinados',p(broke),'| edad retiro',(age/N).toFixed(1))}
const g=play('smart');console.log(g.hist.map(h=>h.age+':'+h.club).join(' > '),'|',JSON.stringify(g.t),'goles',g.goals,'staff',JSON.stringify(g.staff),'casa',g.casa,'patri',E.fmt(E.patrimonio(g)));
