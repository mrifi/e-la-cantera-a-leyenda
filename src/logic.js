/* ===== De la Cantera a Leyenda v2: engine ===== */
const rnd=(a,b)=>a+Math.random()*(b-a), chance=p=>Math.random()<p, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), pickOne=a=>a[Math.floor(Math.random()*a.length)];
const irnd=(a,b)=>Math.floor(rnd(a,b+1));
function nice(v){const s=Math.sign(v),a=Math.abs(v);if(a<100)return Math.round(v);const m=10**(Math.floor(Math.log10(a))-1);return s*Math.round(a/m)*m}
function fmt(v){const a=Math.abs(Math.round(v));let s;
  if(a>=1e6)s=(+(a/1e6).toFixed(a>=1e7?1:2)).toString().replace('.',',')+' M€';
  else s=String(a).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' €';return (v<0?'−':'')+s}
const pct=p=>Math.round(clamp(p,0,1)*100)+'%';
function wpick(w){let s=w.reduce((a,b)=>a+b,0),r=Math.random()*s;for(let i=0;i<w.length;i++){r-=w[i];if(r<=0)return i}return w.length-1}

const TIERS=[
  {n:'Cantera del barrio', div:'Fútbol base',       req:48, sal:0,       spons:2000},
  {n:'Juvenil de élite',   div:'División de Honor', req:57, sal:8000,    spons:6000},
  {n:'Primera Federación', div:'Primera Federación',req:63, sal:30000,   spons:15000},
  {n:'Segunda División',   div:'Segunda División',  req:69, sal:90000,   spons:50000},
  {n:'Primera División',   div:'Primera División',  req:75, sal:450000,  spons:250000},
  {n:'Club grande',        div:'Primera División',  req:80, sal:2000000, spons:1000000},
  {n:'Gigante de Europa',  div:'Élite europea',     req:85, sal:8000000, spons:4000000}
];
// n, tier, req delta, liga/ascenso, copa, plays UCL, UCL strength, objective
const C=(n,t,d,liga,copa,ucl,us,obj)=>({n,t,d,liga,copa,ucl,us,obj});
const CLUBS=[
  C('CD Barrio',0,0,.3,0,0,0,'Pasarlo bien'),
  ...['Juvenil del Barça','Juvenil del Real Madrid','Juvenil del Atlético','Juvenil del Athletic','Juvenil de la Real Sociedad','Juvenil del Villarreal','Juvenil del Valencia','Juvenil del Sevilla','Juvenil del Betis'].map((n,i)=>C(n,1,i<3?1:0,.2,0,0,0,'Formarte')),
  C('Real Zaragoza',2,1,.3,0,0,0,'Ascender'),C('SD Huesca',2,0,.2,0,0,0,'Ascender'),C('CD Mirandés',2,0,.2,0,0,0,'Ascender'),C('Cultural Leonesa',2,0,.2,0,0,0,'Ascender'),C('Real Avilés',2,-1,.12,0,0,0,'Media tabla'),C('UD Logroñés',2,-1,.12,0,0,0,'Media tabla'),C('FC Cartagena',2,0,.18,0,0,0,'Ascender'),
  C('Sporting de Gijón',3,0,.15,0,0,0,'Playoff'),C('Real Oviedo',3,1,.2,0,0,0,'Ascenso directo'),C('Real Valladolid',3,1,.22,0,0,0,'Ascenso directo'),C('Granada CF',3,1,.2,0,0,0,'Ascenso directo'),C('RCD Mallorca',3,1,.25,0,0,0,'Ascenso directo'),C('Girona FC',3,1,.25,0,0,0,'Ascenso directo'),C('CD Leganés',3,0,.15,0,0,0,'Playoff'),C('Cádiz CF',3,0,.15,0,0,0,'Playoff'),C('UD Almería',3,0,.2,0,0,0,'Playoff'),C('Córdoba CF',3,-1,.08,0,0,0,'Media tabla'),C('CD Tenerife',3,-1,.08,0,0,0,'Media tabla'),C('Burgos CF',3,-1,.1,0,0,0,'Media tabla'),
  C('Getafe',4,-1,.004,.05,0,0,'Salvarse'),C('Rayo Vallecano',4,0,.005,.06,.02,.01,'Media tabla'),C('Osasuna',4,0,.005,.07,.02,.01,'Media tabla'),C('Alavés',4,-1,.003,.04,0,0,'Salvarse'),C('Elche',4,-1,.003,.04,0,0,'Salvarse'),C('Levante',4,-1,.003,.04,0,0,'Salvarse'),C('Espanyol',4,0,.005,.06,.02,.01,'Media tabla'),C('Celta',4,1,.008,.08,.08,.015,'Europa'),C('Racing de Santander',4,-1,.003,.05,0,0,'Salvarse'),C('Deportivo',4,0,.004,.06,0,0,'Media tabla'),C('Málaga',4,-1,.003,.05,0,0,'Salvarse'),
  C('Atlético de Madrid',5,2,.12,.15,.95,.09,'Champions y Liga'),C('Athletic Club',5,0,.03,.15,.45,.03,'Europa'),C('Real Sociedad',5,0,.02,.1,.4,.03,'Europa'),C('Villarreal',5,0,.03,.1,.5,.035,'Champions'),C('Real Betis',5,0,.02,.12,.4,.03,'Europa'),C('Sevilla',5,-1,.02,.12,.3,.03,'Europa'),C('Valencia',5,-1,.02,.1,.3,.03,'Europa'),
  C('Real Madrid',6,3,.42,.3,1,.2,'Ganarlo todo'),C('FC Barcelona',6,2,.42,.3,1,.16,'Ganarlo todo'),C('Manchester City',6,2,.4,.25,1,.18,'Ganarlo todo'),C('Bayern de Múnich',6,1,.7,.4,1,.15,'Ganarlo todo'),C('Liverpool',6,1,.35,.2,1,.13,'Ganarlo todo'),C('PSG',6,1,.75,.4,1,.14,'Ganarlo todo'),C('Arsenal',6,0,.3,.2,1,.12,'Ganarlo todo'),
  Object.assign(C('Al-Nassr',4,-2,.45,.3,0,0,'Ganar la liga saudí'),{saudi:1})
];
const club=n=>CLUBS.find(c=>c.n===n);
const NATIONS=[
  {id:'es',n:'España',f:'🇪🇸',conv:80,str:.19,host:1},{id:'ma',n:'Marruecos',f:'🇲🇦',conv:72,str:.08,host:1},{id:'pt',n:'Portugal',f:'🇵🇹',conv:79,str:.12,host:1},
  {id:'fr',n:'Francia',f:'🇫🇷',conv:82,str:.18},{id:'ar',n:'Argentina',f:'🇦🇷',conv:81,str:.17},{id:'br',n:'Brasil',f:'🇧🇷',conv:82,str:.16},
  {id:'en',n:'Inglaterra',f:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',conv:81,str:.13},{id:'de',n:'Alemania',f:'🇩🇪',conv:80,str:.13},{id:'nl',n:'Países Bajos',f:'🇳🇱',conv:79,str:.09},{id:'it',n:'Italia',f:'🇮🇹',conv:79,str:.1}
];
const nation=id=>NATIONS.find(x=>x.id===id)||NATIONS[0];
const START_YEAR=2026, WORLD_CUPS=[2030,2034,2038,2042,2046], MAX_AGE=38;
const UCL_REACH=1.5, WC_REACH=2.3;

const STAFF=[
  {id:'fis',n:'Preparador físico',ic:'st_fis',d:'Sube tu físico y frena el declive con la edad'},
  {id:'tir',n:'Entrenador de tiro',ic:'st_tir',d:'Sube tu tiro y tu acierto en penaltis'},
  {id:'psi',n:'Psicólogo',ic:'brain',d:'Sube tu mental, aguantas mejor la presión y los bajones'},
  {id:'nut',n:'Nutricionista',ic:'st_nut',d:'Recuperas forma antes y te lesionas menos'},
  {id:'fio',n:'Fisio',ic:'physio',d:'Puede evitar lesiones y acorta las recuperaciones'},
  {id:'age',n:'Agente',ic:'agent',d:'Más ofertas, mejores sueldos y negocias mejor'},
  {id:'cm',n:'Community manager',ic:'st_cm',d:'Sube tu fama cada media temporada y frena las polémicas'}
];
const STAFF_COST=[0,2000,10000,45000,200000,800000];
const STAFF_MAX=[1,1,2,3,3,4,5];
const CASA=[{n:'Casa de tus padres',c:0,m:0},{n:'Piso de alquiler',c:8000,m:4},{n:'Piso céntrico',c:45000,m:8},{n:'Chalet con jardín',c:250000,m:12},{n:'Mansión',c:1200000,m:16}];
const COCHE=[{n:'Autobús y bici',p:0,m:0,f:0},{n:'Utilitario',p:12000,m:2,f:0},{n:'Berlina',p:60000,m:4,f:0},{n:'Deportivo',p:300000,m:6,f:1},{n:'Superdeportivo',p:1500000,m:8,f:2}];
const FAMILY_PRICE=250000, PISO_PRICE=300000, REST_PRICE=500000;

function newGame(name,nat){
  return {name:name||'',nat:nat||'es',spin:0,age:16,tiro:50,fisico:56,mental:46,fama:3,forma:85,moral:65,money:0,earned:0,
    club:'CD Barrio',years:9,salary:0,staff:{fis:0,tir:0,psi:0,nut:0,fio:0,age:0,cm:0},casa:0,coche:0,familia:false,
    inv:{fondo:0,pisos:0,pisoVal:PISO_PRICE,rest:null},caps:0,goals:0,pens:0,seasonGoals:0,halfMul:1,saudi:false,
    t:{liga:0,copa:0,champions:0,mundial:0,balon:0,pichichi:0,ascenso:0,juvenil:0},balonBest:0,
    hist:[{age:16,club:'CD Barrio'}],clubSeasons:{},benchSeasons:0,mediaHist:[50],ach:{},newAch:[],over:false,notes:[]};
}
const media=g=>Math.round(.45*g.tiro+.30*g.fisico+.25*g.mental);
const CL=g=>club(g.club);
const lvl=g=>CL(g).t;
const reqOf=c=>TIERS[c.t].req+c.d;
function roleAt(g,c){if(c.t===0)return'titular';const d=media(g)-reqOf(c);return d>=2?'titular':d>=-3?'rotacion':'suplente'}
const role=g=>roleAt(g,CL(g));
const ROLE_TXT={titular:'Titular',rotacion:'Rotación',suplente:'Suplente'}, MINS={titular:85,rotacion:50,suplente:20};
const year=g=>START_YEAR+Math.floor(g.spin/2);
const seasonLbl=g=>`${String(year(g)%100).padStart(2,'0')}/${String((year(g)+1)%100).padStart(2,'0')}`;
const S=g=>[1,2,4,8,25,80,250][lvl(g)];
const maxStaff=g=>STAFF_MAX[lvl(g)];
function staffCost(g){let s=0;for(const k in g.staff)s+=STAFF_COST[g.staff[k]];return s}
function upkeep(g){return CASA[g.casa].c+Math.round(COCHE[g.coche].p*.08)}
function sponsorship(g){const v=Math.round((g.fama/100)**2*TIERS[lvl(g)].spons*(1+.1*g.staff.cm));return v<300?0:v}
function passive(g){return g.inv.pisos*18000+(g.inv.rest&&g.inv.rest.ok?120000:0)}
function patrimonio(g){return g.money+g.inv.fondo+g.inv.pisos*g.inv.pisoVal+(g.inv.rest?g.inv.rest.val:0)}
function moralTarget(g){return 38+CASA[g.casa].m+COCHE[g.coche].m+(g.familia?12:0)+({titular:12,rotacion:0,suplente:-14})[role(g)]+(g.money<0?-15:0)+(g.saudi?-5:0)}
const perf=g=>.85+g.moral*.003;
function penP(g,pressure){return clamp(.58+(g.tiro-60)*.006+(g.mental-60)*.005+g.staff.psi*.015+g.staff.tir*.01-(pressure||0)*.07+(g.moral-60)*.001,.4,.93)}
function seasonNet(g){const gr=g.salary+sponsorship(g);return gr+passive(g)-staffCost(g)-upkeep(g)-Math.round(Math.max(0,gr-30000)*.35)}

/* ---------- wheel ---------- */
const fameAdd=(g,v)=>{g.fama=clamp(g.fama+(v<0?v*(1-.08*g.staff.cm):v),0,100)};
const moralAdd=(g,v)=>{g.moral=clamp(g.moral+(v<0?v*(1-.08*g.staff.psi):v),0,100)};
const GOOD=[
  {id:'golazo',ic:'golazo',lb:'Golazo',w:3,run:g=>{fameAdd(g,6);moralAdd(g,5);g.goals++;g.seasonGoals++;return{t:'¡Golazo de chilena!',x:'El vídeo da la vuelta al mundo. Fama +6, moral +5.',good:1}}},
  {id:'hattrick',ic:'hattrick',lb:'Hat-trick',w:2,run:g=>{g.goals+=3;g.seasonGoals+=3;fameAdd(g,5);moralAdd(g,5);return{t:'¡Hat-trick!',x:'Te llevas el balón a casa. +3 goles, fama +5.',good:1}}},
  {id:'scout',ic:'scout',lb:'Ojeador',w:1.5,run:g=>{const o=makeOffers(g,{winter:true,up:true});if(o.length){g.pendingMarket=o;return{t:'Ojeadores en la grada',x:`Has impresionado a ${o.length===1?'un club':o.length+' clubes'}. Te llegan ofertas.`,good:1}}fameAdd(g,4);return{t:'Un ojeador en la grada',x:'Toma nota de tu nombre. Fama +4.',good:1}}},
  {id:'selec',ic:'selec',lb:'Selección',w:2,run:g=>{const N=nation(g.nat);if(media(g)>=N.conv-5&&g.fama>=15){g.caps++;fameAdd(g,6);moralAdd(g,8);return{t:`¡Convocado con ${N.n}!`,x:`${g.caps===1?'Debutas':'Vuelves'} con la absoluta ${N.f}. Fama +6.`,good:1}}g.mental+=1;moralAdd(g,4);return{t:'Convocado con la sub-21',x:`La absoluta de ${N.n} pide media ${N.conv}. Mental +1.`,good:1}}},
  {id:'sponsor',ic:'sponsor',lb:'Patrocinio',w:2,run:g=>{const v=nice(Math.max(1500*S(g),sponsorship(g)*.6)*rnd(.8,1.3));g.money+=v;g.earned+=v;fameAdd(g,2);return{t:'Contrato de patrocinio',x:'Una marca de botas quiere tu cara en sus anuncios.',v,good:1}}},
  {id:'galones',ic:'coach',lb:'Galones',w:2,run:g=>{g.mental+=1;g.halfMul*=1.3;moralAdd(g,8);return{t:'El míster confía en ti',x:'Te da galones en el vestuario: más minutos. Mental +1, moral +8.',good:1}}},
  {id:'fit',ic:'fit',lb:'Puesta a punto',w:1.5,run:g=>{g.forma=100;g.fisico+=1;g.halfMul*=1.15;return{t:'Estado de forma brutal',x:'Vuelas en cada carrera. Forma al 100%, físico +1.',good:1}}}
];
const BAD=[
  {id:'injury',ic:'injury',lb:'Lesión',w:3,run:g=>{
    if(chance(.07*g.staff.fio))return{t:'¡Tu fisio lo detecta a tiempo!',x:'Una sobrecarga que se queda en susto.',good:1,shield:1};
    const grave=chance(clamp(.3+(g.forma<45?.15:0)-.04*g.staff.nut,.08,.6));
    return{t:grave?'Rotura de ligamentos':'Lesión muscular',x:grave?'El médico dice que necesitas pasar por quirófano.':'Notas un pinchazo en el isquio.',bad:1,opts:[
      {t:grave?'Operarte ya':'Parar y recuperarte',sub:grave?'Te pierdes media temporada · vuelves bien':'Te pierdes unas semanas',go:g=>{g.halfMul*=grave?0:.5;g.forma=clamp(g.forma-(grave?30:10),0,100);g.fisico-=grave?Math.max(1,2-.3*g.staff.fio):0;moralAdd(g,grave?-8:-3);return{t:grave?'Operado con éxito':'Recuperado',x:grave?'Media temporada en la grada, pero vuelves sano.':'Vuelves sin secuelas.',bad:1}}},
      {t:'Infiltrarte y seguir',sub:`Sigues jugando · ${pct(grave?.45:.25)} de recaída grave`,go:g=>{if(chance(grave?.45:.25)){g.halfMul*=0;g.fisico-=4;g.tiro-=1;g.forma=20;moralAdd(g,-15);return{t:'Recaída',x:'Te rompes del todo. Físico −4 y fuera el resto de la temporada.',bad:1}}g.forma=clamp(g.forma-20,0,100);fameAdd(g,3);return{t:'Aguantas',x:'Juegas con dolor y la afición te adora. Fama +3.',good:1}}}]}}},
  {id:'bench',ic:'bench',lb:'Banquillo',w:3,run:g=>{g.halfMul*=.4;fameAdd(g,-2);moralAdd(g,-10);return{t:'Al banquillo',x:'El míster prefiere a otro. Juegas muy poco. Moral −10.',bad:1}}},
  {id:'newcoach',ic:'coach',lb:'Míster nuevo',w:2,run:g=>{g.halfMul*=.6;moralAdd(g,-6);if(chance(.5)){g.mental-=1;return{t:'Llega un míster nuevo',x:'No cuenta contigo y te cambia de posición. Mental −1.',bad:1}}return{t:'Llega un míster nuevo',x:'Tienes que volver a ganarte el puesto.',bad:1}}},
  {id:'polemica',ic:'phone',lb:'Polémica',w:2,run:g=>{fameAdd(g,-9);moralAdd(g,-6);return{t:'Polémica en redes',x:'Un tuit tuyo de hace años sale a la luz. Fama y moral por los suelos.',bad:1}}},
  {id:'racha',ic:'rain',lb:'Mala racha',w:2,run:g=>{g.halfMul*=.5;moralAdd(g,-8);return{t:'Mala racha',x:'Diez partidos sin marcar. La afición empieza a pitar.',bad:1}}},
  {id:'fine',ic:'fine',lb:'Multa',w:1.5,run:g=>{const v=nice(Math.max(400*S(g),g.money*.05));g.money-=v;moralAdd(g,-3);return{t:'Multa del club',x:'Llegaste tarde al entrenamiento. Otra vez.',v:-v,bad:1}}}
];
const DEC=[
  {id:'penalti',ic:'penalty',lb:'Penalti',w:2.5,run:g=>({t:'¡Penalti a favor!',x:'Minuto 82, empate. El balón es tuyo si lo quieres.',pressure:0,opts:[
    {t:'Tirarlo yo',sub:`${pct(penP(g,0))} de marcar según tus stats`,pen:true,go:(g,scored)=>penResult(g,scored,false)},
    {t:'Cedérselo a un compañero',sub:'Sin riesgo, sin gloria',go:g=>({t:'Lo tira tu compañero',x:chance(.75)?'Y marca. Celebras con él.':'Y lo falla. Respiras aliviado.'})}]})},
  {id:'party',ic:'party',lb:'Decisión',w:1.5,run:g=>({t:'Fiesta antes del derbi',x:'Tus amigos te lían para salir la noche antes del partido más importante.',opts:[
    {t:'Salir de fiesta',sub:'50% moral +8 · 50% multa y banquillo',go:g=>{if(chance(.5)){moralAdd(g,8);return{t:'Nadie se entera',x:'Y encima marcas. Moral +8.',good:1}}g.halfMul*=.4;const v=nice(Math.max(300*S(g),g.money*.05));g.money-=v;fameAdd(g,-4);return{t:'Te pillan',x:'Foto en redes, multa y banquillo.',v:-v,bad:1}}},
    {t:'Quedarte en casa',sub:'Forma +15',go:g=>{g.forma=clamp(g.forma+15,0,100);return{t:'Descansas',x:'Llegas fresco al derbi.',good:1}}}]})},
  {id:'extra',ic:'train',lb:'Decisión',w:1.5,run:g=>({t:'Sesiones extra',x:'El club te ofrece trabajo específico después de entrenar.',opts:[
    {t:'Tiro a puerta',sub:'Tiro +1,5 · 20% de sobrecarga',go:g=>{g.tiro+=1.5;if(chance(.2-.03*g.staff.nut)){g.halfMul*=.6;g.forma=clamp(g.forma-25,0,100);return{t:'Te pasas de rosca',x:'Mejoras, pero acabas con una sobrecarga. Tiro +1,5.',bad:1}}return{t:'Puntería fina',x:'Tiro +1,5.',good:1}}},
    {t:'Gimnasio',sub:'Físico +1,5 · 20% de sobrecarga',go:g=>{g.fisico+=1.5;if(chance(.2-.03*g.staff.nut)){g.halfMul*=.6;g.forma=clamp(g.forma-25,0,100);return{t:'Te pasas de rosca',x:'Mejoras, pero acabas con una sobrecarga. Físico +1,5.',bad:1}}return{t:'Más fuerte',x:'Físico +1,5.',good:1}}},
    {t:'Descansar',sub:'Forma +20, moral +3',go:g=>{g.forma=clamp(g.forma+20,0,100);moralAdd(g,3);return{t:'Escuchas a tu cuerpo',x:'Forma +20.',good:1}}}]})},
  {id:'agent',ic:'agent',lb:'Decisión',w:1,run:g=>({t:'Un agente con fama de turbio',x:'Te promete subirte el sueldo un 50% si firmas con él.',opts:[
    {t:'Firmar con él',sub:'50% sueldo ×1,5 · 50% te roba',go:g=>{if(chance(.5)){g.salary=Math.round(g.salary*1.5)+1000;return{t:'¡Lo consigue!',x:'Renegocia tu contrato: sueldo ×1,5.',good:1}}const v=nice(Math.max(1000*S(g),g.money*.3));g.money-=v;return{t:'Te la juega',x:'Desaparece con parte de tu dinero.',v:-v,bad:1}}},
    {t:'Rechazarlo',sub:'Sin riesgo',go:g=>({t:'Lo mandas a paseo',x:'Mejor solo que mal acompañado.'})}]})},
  {id:'youtube',ic:'phone',lb:'Decisión',w:1,run:g=>({t:'Tu propio canal',x:'Te proponen montar un canal de YouTube con retos y vlogs.',opts:[
    {t:'Lanzarlo',sub:'60% fama +10 · 40% fama −6',go:g=>{if(chance(.6+.03*g.staff.cm)){fameAdd(g,10);const v=nice(800*S(g));g.money+=v;g.earned+=v;return{t:'¡Éxito total!',x:'Millones de visitas. Fama +10.',v,good:1}}fameAdd(g,-6);return{t:'Cringe máximo',x:'Te convierten en meme. Fama −6.',bad:1}}},
    {t:'Centrarte en el fútbol',sub:'Mental +1',go:g=>{g.mental+=1;return{t:'Cabeza en el fútbol',x:'Mental +1.',good:1}}}]})},
  {id:'lujo',ic:'car',lb:'Decisión',w:1,run:g=>{const v=nice(Math.max(3000,g.money*.35));return{t:'Capricho de lujo',x:`Te enamoras de un reloj y un coche nuevos. Todo junto: ${fmt(v)}.`,opts:[
    {t:'Darte el capricho',sub:'Moral +12 · fama +4',need:v,go:g=>{g.money-=v;moralAdd(g,12);fameAdd(g,4);return{t:'Te lo das',x:'Te sientes una estrella.',v:-v,good:1}}},
    {t:'Ahorrar',sub:'Tu yo de 40 años te lo agradece',go:g=>({t:'Cabeza fría',x:'El dinero sigue en el banco.',good:1})}]}}},
  {id:'friendbiz',ic:'inv_rest',lb:'Decisión',w:1,run:g=>{const v=nice(Math.max(2000,g.money*.25));return{t:'El restaurante de tu primo',x:`Te pide ${fmt(v)} para abrir un restaurante con tu nombre.`,opts:[
    {t:`Invertir ${fmt(v)}`,sub:'45% ×2,5 · 55% lo pierdes',need:v,go:g=>{g.money-=v;if(chance(.45)){const w=nice(v*2.5);g.money+=w;g.earned+=w-v;fameAdd(g,2);return{t:'¡Se llena cada noche!',x:'Recuperas tu dinero con creces.',v:w-v,good:1}}return{t:'Cierra a los seis meses',x:'Las comidas familiares se ponen tensas.',v:-v,bad:1}}},
    {t:'Decirle que no',sub:'Sin riesgo',go:g=>{moralAdd(g,-2);return{t:'Le dices que no',x:'Se enfada un poco, pero se le pasará.'}}}]}}},
  {id:'saudi',ic:'cash',lb:'Decisión',w:1.5,run:g=>{if(g.age<28||lvl(g)<4||g.saudi)return DEC[0].run(g);const s=Math.max(g.salary*5,15e6);return{t:'Oferta millonaria de Arabia',x:`El Al-Nassr te ofrece ${fmt(s)} al año. Pero dejarías Europa: adiós Champions y Balón de Oro.`,opts:[
    {t:'Aceptar los petrodólares',sub:`${fmt(s)}/año · fama −20`,go:g=>{g.saudi=true;sign(g,{club:'Al-Nassr',sal:s,years:3,prima:0});fameAdd(g,-20);return{t:'Te vas a Arabia',x:'Tu cuenta bancaria lo celebra. Tu legado, no tanto.',good:1}}},
    {t:'Seguir en Europa',sub:'Vas a por la gloria · fama +3',go:g=>{fameAdd(g,3);return{t:'Rechazas la oferta',x:'La afición te lo agradece. Fama +3.',good:1}}}]}}},
  {id:'loan',ic:'suitcase',lb:'Decisión',w:1,run:g=>{if(lvl(g)<2||role(g)==='titular')return DEC[2].run(g);const c=pickOne(CLUBS.filter(x=>x.t===lvl(g)-1&&!x.saudi));return{t:'Te ofrecen una cesión',x:`El ${c.n} quiere tenerte cedido media temporada. Allí jugarías siempre.`,opts:[
    {t:'Aceptar la cesión',sub:'Juegas todo · stats +1',go:g=>{g.tiro+=1;g.fisico+=1;g.mental+=1;g.halfMul*=1.5;moralAdd(g,8);return{t:'Cedido al '+c.n,x:'Minutos, goles y confianza.',good:1}}},
    {t:'Quedarte a pelear',sub:'Sigues en tu club',go:g=>({t:'Te quedas',x:'Vas a pelear por tu sitio.'})}]}}}
];
function penResult(g,scored,final){
  if(scored){g.goals++;g.seasonGoals++;g.pens++;fameAdd(g,final?8:5);moralAdd(g,6);g.mental+=.5;return{t:'¡GOOOL!',x:final?'Lo clavas en la escuadra. El estadio explota.':'Engañas al portero. Fama +5.',good:1}}
  fameAdd(g,final?-8:-5);moralAdd(g,-10);return{t:'¡Fallas!',x:final?'El portero te lo para. Silencio en la grada.':'Lo para el portero. Te pitan. Fama −5, moral −10.',bad:1}}
function pick(pool,n,used){const out=[];for(let k=0;k<n;k++){const av=pool.filter(e=>!used.has(e.id));let s=av.reduce((a,e)=>a+e.w,0),r=Math.random()*s;for(const e of av){r-=e.w;if(r<=0){out.push(e);used.add(e.id);break}}}return out}
function makeWheel(){const used=new Set(),G=pick(GOOD,3,used),B=pick(BAD,3,used),D=pick(DEC,2,used);
  return [G[0],B[0],D[0],G[1],B[1],G[2],B[2],D[1]].map(e=>({...e,kind:GOOD.includes(e)?'good':BAD.includes(e)?'bad':'dec'}))}
const resolveSeg=(g,seg)=>seg.run(g);

/* ---------- market ---------- */
function sign(g,o){const prev=g.club;g.club=o.club;g.salary=o.sal;g.years=o.years;if(o.prima){g.money+=o.prima;g.earned+=o.prima}
  if(prev!==o.club){g.hist.push({age:g.age,club:o.club});g.benchSeasons=0}checkAch(g)}
function makeOffer(g,c,renew){
  const r=roleAt(g,c),ag=g.staff.age;
  let sal=TIERS[c.t].sal*(1+c.d*.12)*rnd(.85,1.2)*(1+.05*ag)*({titular:1.1,rotacion:1,suplente:.8})[r]*(1+g.fama/400);
  if(renew)sal=Math.max(sal,g.salary*({titular:1.25,rotacion:1.05,suplente:.9})[r]);
  sal=nice(Math.max(sal,c.t===0?0:3000));
  return{club:c.n,t:c.t,role:r,mins:MINS[r],sal,years:irnd(2,5),prima:renew?0:nice(sal*rnd(.1,.35)),obj:c.obj,ucl:c.ucl,renew:!!renew,neg:false}}
function makeOffers(g,opt={}){
  const m=media(g),cur=CL(g),L=cur.t,ag=g.staff.age;
  let n=opt.winter?irnd(1,2):2+(ag>=2)+(ag>=4)+(g.fama>55?1:0);n=Math.min(n,4);
  const cands=CLUBS.filter(c=>!c.saudi&&c.n!==g.club&&c.t>0&&!(c.t===1&&g.age>=18)&&c.t>=Math.max(1,L-1)&&c.t<=L+3&&m>=reqOf(c)-5-ag&&(!opt.up||c.t>L));
  const w=cands.map(c=>{const d=m-reqOf(c);return (c.t>=L?1+(c.t-L)*.6:.5)*(d>=-2?1.2:.6)*(.5+g.fama/100)});
  const out=[];const pool=cands.slice(),pw=w.slice();
  while(out.length<n&&pool.length){const i=wpick(pw);out.push(makeOffer(g,pool[i]));pool.splice(i,1);pw.splice(i,1)}
  out.sort((a,b)=>b.t-a.t||b.sal-a.sal);
  return out;
}
function negotiate(g,o){if(o.neg)return false;o.neg=true;if(chance(.5+.06*g.staff.age)){o.sal=nice(o.sal*1.25);o.prima=nice(o.prima*1.2);return true}o.gone=true;return false}

/* ---------- half season ---------- */
function payStaff(g){const notes=[];const ids=Object.keys(g.staff).sort((a,b)=>g.staff[b]-g.staff[a]);
  for(const k of ids){if(g.money>=0)break;if(g.staff[k]>0){notes.push(STAFF.find(s=>s.id===k).n);g.staff[k]=0}}
  if(g.money<0&&g.casa>0){notes.push(CASA[g.casa].n+' (vuelves a algo más barato)');g.casa=Math.max(0,g.casa-1)}
  return notes}
function endHalf(g){
  const c=CL(g),r=role(g),L=c.t,a=g.age,base={titular:7,rotacion:4,suplente:1.2}[r],tierGoal=[1.2,1.15,1.1,1.05,1,.95,.92][L];
  const diff=media(g)-reqOf(c),pf=perf(g);
  const goals=Math.max(0,Math.round(base*tierGoal*clamp(.75+diff/25,.3,1.45)*rnd(.6,1.4)*g.halfMul*pf*(g.forma<40?.7:1)));
  g.goals+=goals;g.seasonGoals+=goals;
  fameAdd(g,goals*[.3,.4,.5,.7,1,1.3,1.6][L]*.5-(r==='suplente'?1.5:0)+g.staff.cm*.6+COCHE[g.coche].f);
  // growth
  const play=(r==='titular'?1:r==='rotacion'?.7:.35)*(g.halfMul>0?1:.3);
  let G=a<=19?rnd(1.3,2.65):a<=22?rnd(.9,1.9):a<=26?rnd(.35,1.25):a<=29?rnd(0,.6):a<=31?rnd(-.8,.1):rnd(-2,-1);
  if(G>0)G*=play*pf;
  g.tiro+=G*rnd(.8,1.2)*(G<0?.7:1)+g.staff.tir*.1;
  g.fisico+=G*rnd(.9,1.25)*(G<0?1-.12*g.staff.fis:1)+g.staff.fis*.1;
  g.mental+=Math.max(0,G)*.6+(a>=22&&a<=33?.35:.1)+g.staff.psi*.1;
  for(const k of['tiro','fisico','mental'])g[k]=clamp(g[k],30,99);
  g.forma=clamp(g.forma+15+4*g.staff.nut,0,100);
  g.moral=clamp(g.moral+(moralTarget(g)-g.moral)*.35,0,100);
  // money
  const gross=g.salary/2+sponsorship(g)/2,tax=Math.round(Math.max(0,gross-15000)*.35),inc=Math.round(g.salary/2),sp=Math.round(sponsorship(g)/2),pas=Math.round(passive(g)/2),cost=Math.round((staffCost(g)+upkeep(g))/2);
  const fBefore=g.inv.fondo;g.inv.fondo=Math.round(g.inv.fondo*(1+rnd(-.07,.11)));
  g.inv.pisoVal=Math.round(g.inv.pisoVal*1.012);
  g.money+=inc+sp+pas-cost-tax;g.earned+=inc+sp+pas-tax;
  const fired=payStaff(g);
  const res={goals,role:r,inc,sp,pas,cost,tax,fondo:g.inv.fondo-fBefore,fired,season:null};
  g.halfMul=1;g.spin++;
  if(g.spin%2===0)res.season=seasonCalc(g);
  else if(chance(.22+.04*g.staff.age)){const o=makeOffers(g,{winter:true});if(o.length)res.winter=o}
  g.mediaHist.push(media(g));checkAch(g);
  return res;
}
function seasonCalc(g){
  const c=CL(g),L=c.t,r=role(g),endYear=START_YEAR+g.spin/2;
  const impact=({titular:1.15,rotacion:1,suplente:.85})[r]*clamp(1+(media(g)-reqOf(c))/40,.8,1.25);
  const s={goals:g.seasonGoals,titles:[],finals:[],wc:null,year:endYear,club:c.n};
  if(chance(c.liga*impact)){if(L>=4){g.t.liga++;s.titles.push(c.saudi?'Liga saudí':'Liga')}else if(L>=2){g.t.ascenso++;s.titles.push('Ascenso')}else{g.t.juvenil++;s.titles.push('Liga juvenil')}}
  if(L>=4&&chance(c.copa*2*impact))s.finals.push('copa');
  if(!c.saudi&&c.ucl&&chance(c.ucl)){s.ucl=true;if(chance(c.us*UCL_REACH*impact))s.finals.push('ucl')}
  if(L>=4&&!c.saudi&&g.seasonGoals>=24){g.t.pichichi++;s.titles.push('Pichichi')}
  if(WORLD_CUPS.includes(endYear)){const N=nation(g.nat),conv=media(g)>=N.conv&&g.fama>=20&&(g.caps>0||media(g)>=N.conv+3);
    s.wc={year:endYear,conv,host:N.host&&endYear===2030,final:false};
    if(conv){g.caps+=5;if(chance(N.str*WC_REACH*(s.wc.host?1.35:1)*clamp(1+(media(g)-N.conv)/30,.9,1.25)))s.wc.final=true}}
  if(s.wc&&s.wc.final)s.finals.push('wc');
  return s;
}
/* ---------- finals ---------- */
const OPP_UCL=['Real Madrid','FC Barcelona','Manchester City','Bayern de Múnich','Liverpool','PSG','Arsenal','Inter de Milán','Borussia Dortmund'];
const OPP_COPA=['Athletic Club','Real Sociedad','Real Betis','Valencia','Sevilla','Atlético de Madrid','Real Madrid','FC Barcelona','Osasuna','Mallorca'];
function momentPool(g,pressure){const t=g.tiro,f=g.fisico,m=g.mental,k=-pressure*.02;
  return[
    {t:'Mano a mano con el portero',x:'Te quedas solo delante del portero. ¿Qué haces?',opts:[{t:'Regatearlo',p:.3+(f-70)*.008+k},{t:'Picarla por encima',p:.26+(t-70)*.006+(m-70)*.006+k},{t:'Chutar cruzado',p:.33+(t-70)*.008+k}]},
    {t:'Centro al área',x:'Un centro perfecto desde la banda derecha.',opts:[{t:'Remate de cabeza',p:.27+(f-70)*.009+k},{t:'Volea a la media vuelta',p:.22+(t-70)*.011+k}]},
    {t:'Falta en la frontal',x:'Falta peligrosa a 22 metros.',opts:[{t:'Tirarla tú',p:.2+(t-70)*.008+(m-70)*.003+k},{t:'Que la tire el especialista',p:.15,mate:1}]},
    {t:'Minuto 90',x:'Contraataque. Tu compañero está solo a tu izquierda.',opts:[{t:'Chutar tú',p:.3+(t-70)*.008+(m-70)*.004+k},{t:'Pasársela',p:.38,mate:1}]},
    {t:'¡Penalti en la final!',x:'El árbitro señala el punto de penalti.',pen:true,opts:[{t:'Tirarlo tú',p:penP(g,pressure),pen:true},{t:'Que lo tire el capitán',p:.72,mate:1}]}
  ].map(mo=>({...mo,opts:mo.opts.map(o=>({...o,p:clamp(o.p,.06,.9)}))}))}
function makeFinal(g,type){
  const c=CL(g),N=nation(g.nat);
  const pressure=type==='copa'?1:2;
  const opp=type==='wc'?pickOne(NATIONS.filter(x=>x.id!==g.nat)).n:pickOne((type==='ucl'?OPP_UCL:OPP_COPA).filter(x=>x!==c.n));
  const title=type==='wc'?`Final del Mundial ${START_YEAR+g.spin/2}`:type==='ucl'?'Final de la Champions':'Final de Copa';
  const us=type==='wc'?`${N.f} ${N.n}`:c.n;
  const oppGoals=[0,1,2][wpick(type==='copa'?[.42,.4,.18]:[.33,.42,.25])];
  const mateGoals=[0,1,2][wpick([.5,.36,.14])];
  const pool=momentPool(g,pressure);let ids=[0,1,2,3].sort(()=>Math.random()-.5).slice(0,type==='copa'?1:2);
  if(chance(.3))ids[ids.length-1]=4;
  return{type,title,us,opp,pressure,oppGoals,mateGoals,my:0,moments:ids.map(i=>pool[i]),step:0,log:[]};
}
function playMoment(g,F,oi,forced){
  const mo=F.moments[F.step],o=mo.opts[oi];F.step++;
  const ok=forced!=null?forced:chance(o.p);
  if(ok){F.my++;if(!o.mate){g.goals++;g.seasonGoals++;fameAdd(g,4)}}
  const txt=ok?(o.mate?'¡Gol de tu compañero!':'¡GOOOOL TUYO!'):(o.pen||/Penalti/.test(mo.t)?'¡Parada del portero!':pickOne(['Se va fuera por poco.','¡Paradón del portero!','Al palo...']));
  F.log.push({t:mo.t,ok,txt});return{ok,txt,mate:!!o.mate};
}
const finalScore=F=>({us:F.mateGoals+F.my,them:F.oppGoals});
function shootout(F){return{ours:[0,1,2,3].map(()=>chance(.75)),theirs:[0,1,2,3,4].map(()=>chance(.75))}}
function finishFinal(g,F,won){const s=g._season;
  const name=F.type==='wc'?`Mundial ${START_YEAR+g.spin/2}`:F.type==='ucl'?'Champions League':'Copa';
  if(won){if(F.type==='wc')g.t.mundial++;else if(F.type==='ucl')g.t.champions++;else g.t.copa++;if(s)s.titles.push(name);fameAdd(g,F.type==='copa'?5:12);moralAdd(g,12)}
  else{moralAdd(g,-8);if(s)s.lost=(s.lost||[]).concat(name)}
  checkAch(g);return name}
/* ---------- season close ---------- */
function seasonClose(g,s){
  const c=CL(g),L=c.t,r=role(g),m=media(g);
  let balon=false,rank=0;
  if(!g.saudi&&L>=5&&m>=87&&r!=='suplente'){const p=(m-87)*.02+(s.titles.includes('Champions League')?.22:0)+(s.titles.some(t=>t.startsWith('Mundial'))?.22:0)+(s.titles.includes('Liga')?.04:0)+(s.titles.includes('Pichichi')?.05:0)+g.fama/2000;
    if(chance(clamp(p,0,.85))){balon=true;g.t.balon++;s.titles.push('Balón de Oro');fameAdd(g,10)}else{rank=clamp(Math.round(10-p*25+rnd(-1,1)),2,15)}}
  if(!balon&&rank)g.balonBest=g.balonBest?Math.min(g.balonBest,rank):rank;
  g.clubSeasons[g.club]=(g.clubSeasons[g.club]||0)+1;
  if(r==='suplente')g.benchSeasons++;else g.benchSeasons=0;
  g.years=Math.max(0,g.years-1);g.age++;g.seasonGoals=0;
  let offers=[],mustMove=false;
  if(!(g.saudi&&g.years>0)){
    if(g.saudi)g.saudi=false;
    offers=makeOffers(g);
    const transfer=g.benchSeasons>=2&&L>0,expired=g.years<=0&&L>0;
    if(expired&&!transfer&&r!=='suplente'&&!c.saudi)offers.unshift(makeOffer(g,c,true));
    mustMove=transfer||expired;
    if(mustMove&&!offers.length){const low=CLUBS.filter(x=>!x.saudi&&x.t===Math.max(2,L-1)&&x.n!==g.club);offers=[makeOffer(g,pickOne(low))]}
  }
  const canRetire=g.age>=33,forced=g.age>=MAX_AGE;
  if(forced)g.over=true;
  checkAch(g);
  delete g._season;return{balon,rank,offers,mustMove,canRetire,forced};
}
function retire(g){g.over=true;g.retired=true;checkAch(g)}

/* ---------- shop: staff, life, investments ---------- */
function hireStaff(g,id,L){if(L<0||L>maxStaff(g))return false;const add=STAFF_COST[L]-STAFF_COST[g.staff[id]];if(add>0&&g.money<STAFF_COST[L]/2)return false;g.staff[id]=L;return true}
function setCasa(g,i){if(i>0&&g.money<CASA[i].c/2)return false;g.casa=i;return true}
function buyCoche(g,i){const p=COCHE[i].p,refund=Math.round(COCHE[g.coche].p*.3);if(i===g.coche||g.money+refund<p)return false;g.money+=refund-p;g.coche=i;return true}
function buyFamily(g){if(g.familia||g.money<FAMILY_PRICE)return false;g.money-=FAMILY_PRICE;g.familia=true;g.moral=clamp(g.moral+15,0,100);checkAch(g);return true}
function fondoIn(g,v){v=Math.min(v,g.money);if(v<=0)return 0;g.money-=v;g.inv.fondo+=v;return v}
function fondoOut(g){const v=g.inv.fondo;g.money+=v;g.inv.fondo=0;return v}
function buyPiso(g){const p=Math.round(g.inv.pisoVal);if(g.money<p||g.inv.pisos>=8)return false;g.money-=p;g.inv.pisos++;return true}
function sellPiso(g){if(!g.inv.pisos)return false;g.inv.pisos--;g.money+=Math.round(g.inv.pisoVal*.95);return true}
function buyRest(g){if(g.inv.rest||g.money<REST_PRICE)return false;g.money-=REST_PRICE;const ok=chance(.55);g.inv.rest={ok,val:ok?700000:80000,open:true};return ok}

/* ---------- legacy ---------- */
const RANKS=['Se quedó en promesa','Profesional','Jugador de Primera','Internacional','Estrella mundial','Leyenda','Leyenda eterna'];
function rank(g){const big=(g.t.mundial>0)+(g.t.champions>0)+(g.t.balon>0);
  if(big===3)return 6;if(big===2)return 5;if(big===1)return 4;
  const maxL=Math.max(...g.hist.map(h=>club(h.club).t));
  if(maxL>=4&&g.caps>0)return 3;if(maxL>=4)return 2;if(maxL>=2)return 1;return 0}
function tags(g){const out=[];const top=Object.entries(g.clubSeasons).sort((a,b)=>b[1]-a[1])[0];
  if(top&&top[1]>=6&&club(top[0]).t>=2)out.push('Ídolo del '+top[0]);
  const p=patrimonio(g);if(g.earned>=3e6&&p<200000)out.push('Arruinado');else if(p>=30e6)out.push('Retiro de lujo');
  if(g.pens>=10)out.push('Especialista en penaltis');return out}
const ACH=[
  {id:'debut',n:'Debut profesional',d:'Ficha por un club de Primera Federación o superior',ok:g=>lvl(g)>=2},
  {id:'primera',n:'Llegar a Primera',d:'Juega en Primera División',ok:g=>lvl(g)>=4&&!g.saudi},
  {id:'selec',n:'Internacional',d:'Debuta con tu selección absoluta',ok:g=>g.caps>0},
  {id:'g100',n:'Centenario',d:'Marca 100 goles',ok:g=>g.goals>=100},
  {id:'g300',n:'Máquina de goles',d:'Marca 300 goles',ok:g=>g.goals>=300},
  {id:'pens',n:'Sangre fría',d:'Marca 10 penaltis',ok:g=>g.pens>=10},
  {id:'family',n:'Orgullo familiar',d:'Compra una casa a tus padres',ok:g=>g.familia},
  {id:'million',n:'Millonario',d:'Patrimonio de 10 M€',ok:g=>patrimonio(g)>=1e7},
  {id:'giant',n:'Galáctico',d:'Ficha por un gigante de Europa',ok:g=>lvl(g)>=6&&!g.saudi},
  {id:'ucl',n:'Noche europea',d:'Gana la Champions League',ok:g=>g.t.champions>0},
  {id:'wc',n:'Campeón del mundo',d:'Gana un Mundial',ok:g=>g.t.mundial>0},
  {id:'bdo',n:'El mejor del mundo',d:'Gana el Balón de Oro',ok:g=>g.t.balon>0},
  {id:'triple',n:'Leyenda eterna',d:'Gana Mundial, Champions y Balón de Oro',ok:g=>g.t.mundial&&g.t.champions&&g.t.balon}
];
function checkAch(g){for(const a of ACH)if(!g.ach[a.id]&&a.ok(g)){g.ach[a.id]=g.age;g.newAch.push(a)}}
if(typeof module!=='undefined'&&module.exports)module.exports={TIERS,CLUBS,NATIONS,STAFF,STAFF_COST,STAFF_MAX,CASA,COCHE,FAMILY_PRICE,PISO_PRICE,REST_PRICE,club,nation,newGame,media,lvl,role,roleAt,reqOf,ROLE_TXT,MINS,year,seasonLbl,makeWheel,resolveSeg,penP,penResult,makeOffers,makeOffer,negotiate,sign,endHalf,seasonCalc,makeFinal,playMoment,finalScore,shootout,finishFinal,seasonClose,retire,hireStaff,setCasa,buyCoche,buyFamily,fondoIn,fondoOut,buyPiso,sellPiso,buyRest,maxStaff,staffCost,upkeep,sponsorship,passive,patrimonio,seasonNet,moralTarget,rank,RANKS,tags,ACH,fmt,pct,chance,clamp};
/* ===== end engine ===== */
