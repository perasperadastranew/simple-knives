{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)]
// pictures live in memory once, as blobs; nothing is decoded from long strings while the page moves
let ready=false
const blobs={},urls={},inline=n=>ASSETS[n].startsWith('data:')
const dec=n=>{const [h,d]=ASSETS[n].split(','),b=atob(d),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return new Blob([u],{type:h.slice(5,-7)})}
const pull=async n=>{const r=await fetch(ASSETS[n]);if(!r.ok)throw Error(n+' '+r.status);if(ready||!r.body)return r.blob()
  const q=r.body.getReader(),a=[];for(;;){const {done,value}=await q.read();if(done)break;a.push(value);lp(value.length)}return new Blob(a,{type:n.endsWith('jpg')?'image/jpeg':'image/webp'})}
const blob=n=>blobs[n]??=inline(n)?Promise.resolve(dec(n)):pull(n).catch(e=>{delete blobs[n];throw e})
const url=n=>urls[n]??=inline(n)?URL.createObjectURL(dec(n)):ASSETS[n]
// no hanging prepositions
const nb=s=>s.replace(/(^|[\s(])([а-яёa-z]{1,3}|\d+)\s+(?=\S)/gi,'$1$2\u00a0').replace(/(?<=^|[\s\u00a0(])([а-яё]{1,3}|\d+) +(?=\S)/gi,'$1\u00a0').replace(/ —/g,'\u00a0—')
const rad=d=>d*Math.PI/180

// tilt — how the knife stands in the product; at — which part the macro shows (0 tip … 1 grip end)
const K=[
{id:'fish',idea:"Филе одним движением",pts:[[0.17, "Загнутый кончик", "Заходит под кожу и ведёт её до хвоста"], [0.45, "Узкий клинок", "Идёт вплотную к хребту"], [0.77, "Чешуя", "Рельеф лежит под всей ладонью"]],mark:'Чешуя',slab:2.9641,name:'Рыба',own:'Для рыбы',cm:16,lead:'Узкий изогнутый клинок идёт вдоль хребта и снимает филе одним движением.',
 tex:'Чешуя на рукояти',texp:'Рельеф повторяет рыбью чешую. Пальцы узнают нож раньше, чем глаза.',at:.79,
 tasks:['Филе','Стейки','Кожа'],cutp:'Тонкий клинок идёт вдоль кости и не рвёт мякоть.',
 deep:'#15303f',mid:'#6d94b0',pale:'#dde8ee',ink:'#ffffff',bar:'#15303f',floor:'#0f2532',tilt:15,bury:.075,l:315,r:2},
{id:'vegetables',idea:"Слушается пальцев, а не кисти",pts:[[0.16, "Острый кончик", "Вырезает глазки и сердцевину"], [0.4, "Короткий клинок", "Удобно чистить на весу"], [0.75, "Стебель", "Вьётся вокруг рукояти"]],mark:'Прожилки',slab:2.6908,name:'Овощи',own:'Для овощей',cm:9,lead:'Короткий клинок для мелкой работы. Очистить, вырезать, нарезать.',
 tex:'Прожилки листа',texp:'По рукояти поднимается стебель, и металл такой же зелёный, как то, что он режет.',at:.74,
 tasks:['Огурцы','Авокадо','Зелень'],cutp:'Маленький нож слушается пальцев, а не кисти.',
 deep:'#1e3214',mid:'#8fb166',pale:'#e4edd6',ink:'#ffffff',bar:'#1e3214',floor:'#172a0e',tilt:-14,bury:.115,rim:[.006,-.020,7],rx:.014,l:235,r:-3},
{id:'bread',idea:"Давить не нужно",pts:[[0.15, "Скруглённый нос", "Не цепляется за доску"], [0.42, "Волнистая кромка", "Держится за корку"], [0.77, "Три надреза", "Как на батоне перед печью"]],mark:'Корка',slab:3.1655,name:'Хлеб',own:'Для хлеба',cm:12,lead:'Волнистая кромка проходит корку и не мнёт мякиш.',
 tex:'Надрезы на корке',texp:'Три косых надреза на рукояти, как на батоне перед печью.',at:.75,
 tasks:['Багет','Каравай','Тосты'],cutp:'Зубцы держатся за корку, поэтому давить не нужно.',
 deep:'#3c2014',mid:'#d29a7a',pale:'#f5e6dc',ink:'#ffffff',bar:'#3c2014',floor:'#33190e',tilt:20,bury:.085,l:380,r:1},
{id:'cheese',idea:"Ломтик не прилипает",pts:[[0.13, "Раздвоенный кончик", "Подхватывает ломтик"], [0.4, "Отверстия", "Меньше стали касается сыра"], [0.77, "Гладкая рукоять", "Плавно переходит в клинок"]],mark:'Срез',slab:2.6759,name:'Сыр',own:'Для сыра',cm:20,lead:'Ломтик не липнет к клинку с отверстиями, а раздвоенный кончик его подхватит.',
 tex:'Дырки в клинке',texp:'Отверстия разного размера, как на срезе. Чем меньше стали, тем легче отходит ломтик.',at:.3,
 tasks:['Твёрдый','Мягкий','С плесенью'],cutp:'Кончиком удобно переложить кусок на тарелку.',
 deep:'#3b2906',mid:'#dda63a',pale:'#f8eccd',ink:'#241803',bar:'#f3cf7c',floor:'#241803',tilt:13,bury:.09,l:290,r:-2},
{id:'meat',idea:"Рубит своим весом",pts:[[0.17, "Отверстие", "Нож можно повесить на крюк"], [0.42, "Высокий клинок", "Вся тяжесть над кромкой"], [0.78, "Грань", "Идёт по рукояти до торца"]],mark:'Мякоть',slab:2.844,name:'Мясо',own:'Для мяса',cm:18,lead:'Широкий тяжёлый клинок. Рубит, а не пилит.',
 tex:'Цвет мякоти',texp:'Бордовый от обуха до торца рукояти. Грань ловит свет, как свежий срез.',at:.44,
 tasks:['Рёбра','Стейки','Отбивные'],cutp:'Работает вес самого ножа, рука только направляет.',
 deep:'#2b0710',mid:'#7d1d31',pale:'#f0dedf',ink:'#f7dfdc',bar:'#3b0a15',floor:'#f7dfdc',tilt:-27,bury:.10,l:345,r:1},
{id:'chef',idea:"Один вместо целого ящика",pts:[[0.14, "Острый нос", "Режет качанием, не отрываясь от доски"], [0.42, "Следы молота", "Под ломтиком остаётся воздух"], [0.79, "Гладкая рукоять", "Из того же куска стали"]],mark:'Чеканка',slab:2.7774,name:'Шеф',own:'Для всего остального',cm:22,lead:'Большой универсальный нож для всего, на что не нашлось отдельного.',
 tex:'Следы молота',texp:'Каждая вмятина ловит свет под своим углом. Воздух под ломтиком не даёт ему прилипнуть.',at:.4,
 tasks:['Капуста','Зелень','Коренья'],cutp:'Им начинают ужин и чаще всего заканчивают.',
 deep:'#17181a',mid:'#a3a5a6',pale:'#ecece9',ink:'#121212',bar:'#e4e4e0',floor:'#121212',tilt:17,bury:.075,l:400,r:-1}]
const by=Object.fromEntries(K.map(k=>[k.id,k]))
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
const root=document.documentElement

// ---------- static markup
$('#dock').innerHTML=K.map(k=>`<button data-id="${k.id}" aria-pressed="false"><span><b>${k.name}</b> <small>${k.cm} см</small></span><img src="${url('knife-'+k.id+'.webp')}" alt="" style="--l:${Math.round(k.l*.5)}px"></button>`).join('')
$('#hang').innerHTML=K.map(k=>`<button data-id="${k.id}" aria-label="Рассмотреть нож: ${k.name}" style="--l:${k.l/400};--a:${MESH[k.id].a}"><i><img src="${url('knife-'+k.id+'.webp')}" alt="" loading="lazy"></i><span><b>${k.name}</b>${k.cm} см</span></button>`).join('')
$('#bar div').innerHTML=K.map(k=>`<button data-id="${k.id}" aria-pressed="false">${k.name}</button>`).join('')
$('#pockets').innerHTML=K.map(k=>`<button data-id="${k.id}" aria-pressed="false" aria-label="${k.name}, ${k.cm} см"><img src="${url('knife-'+k.id+'.webp')}" alt=""><b>${k.name}</b><small></small></button>`).join('')
$$('.props p,.top p').forEach(e=>e.textContent=nb(e.textContent))

// ---------- layout numbers
let W,H,phone,cur=K[3],stage=null,dirty=true,tr=null
const plates=(()=>{try{return Plates($('#plates'))}catch(e){console.warn(e);return null}})()
const tops={}
function measure(){
  W=innerWidth;H=$('#heroPin').offsetHeight;phone=W<=820||W<=H
  for(const id of ['hero','length','touch','slice','story','collection','set','table'])tops[id]=$('#'+id).getBoundingClientRect().top+scrollY
  stage?.resize(W,H,devicePixelRatio||1);plates?.resize(W,H,devicePixelRatio||1)
  slit(cur)
  for(const m of $$('.mark,.mark2'))fitTo(m,W-2*parseFloat(getComputedStyle(root).getPropertyValue('--x')||0)-(phone?28:W*.045))
  ruler();notes();still();table(scrollY);dirty=true
}
// where the product's top surface is on screen (the plates are composed with it at the fixed point below)
function entry(){const [w,h]=phone?[1000,1900]:[2400,1350],s=Math.max(W/w,H/h);return{x:W/2,y:H/2+(phone?.03:.052)*h*s}}
const key=k=>(phone?'m-':'d-')+k.id
const loadPlate=k=>plates&&plates.load(key(k),blob((phone?'herom-':'hero-')+k.id+'.webp'))
function still(){if(!plates||!ready)return;loadPlate(cur).then(()=>{if(!tr)plates.draw(key(cur),key(cur),{p:0,e:entry()})})}
function fitTo(el,w){el.style.fontSize='';const r=document.createRange();r.selectNodeContents(el);const t=r.getBoundingClientRect().width;if(t)el.style.fontSize=parseFloat(getComputedStyle(el).fontSize)*w/t+'px'}

// ---------- poses. Every pose is stored by the centre of the artwork, so any two can be mixed.
const cs=Math.cos,sn=Math.sin
function anchored(k,x,y,len,angle,v,u=.5,rest={}){
  const m=MESH[k.id],lx=(u-.5)*m.a*len,ly=(v-.5)*len          // offset of the anchor from the centre, y down
  return{x:x-(lx*cs(angle)-ly*sn(angle)),y:y-(lx*sn(angle)+ly*cs(angle)),len,angle,roll:0,pitch:0,...rest}
}
const tipU={fish:.33,vegetables:.52,bread:.6,cheese:.3,meat:.86,chef:.45}
// The place where the blade goes in. Avocado: behind the upper rim, which is a curve; others: a level top.
const PLATE={fish:[.76,.60],vegetables:[.82,.60],bread:[.80,.62],cheese:[.98,.60],meat:[1.12,.62],chef:[1,.62]}
function place(k){
  const e=entry(),s=phone?Math.max(W/1000,H/1900)*1900*.62*PLATE[k.id][1]:Math.max(W/2400,H/1350)*1350*.96*PLATE[k.id][0]
  const [dx,dy,c]=k.rim||(phone&&k.id==='meat'?[-.11,0,0]:[0,0,0])
  return{x:e.x+dx*s,y:e.y+dy*s,rx:e.x+(k.rx??dx)*s,rc:c/s}
}
const outline={}
function blade(k,v){                                        // blade width at height v, from the mesh itself
  const o=outline[k.id]??=(()=>{const b=atob(MESH[k.id].v),n=MESH[k.id].n,d=new DataView(Uint8Array.from(b,c=>c.charCodeAt(0)).buffer);return Array.from({length:n},(_,i)=>[d.getUint16(i*12,true)/65535,d.getUint16(i*12+2,true)/65535])})()
  let a=1,z=0;for(const [u,w] of o)if(Math.abs(w-v)<.006){a=Math.min(a,u);z=Math.max(z,u)}
  return[a,z]
}
function slit(k){                                           // the cut in the product: as wide as the blade and turned with it
  const el=$('#slit');if(k.rim){el.style.display='none';return}
  const p=stuck(k),e=place(k),[a,z]=blade(k,MESH[k.id].top+k.bury),f=MESH[k.id].a*p.len*cs(p.roll),w=(z-a)*f
  el.style.cssText=`display:block;opacity:${el.style.opacity||0};left:${e.x-((a+z)/2-tipU[k.id])*f}px;top:${e.y}px;width:${w*1.35}px;height:${Math.max(5,w*.2)}px;transform:translate(-50%,-50%) rotate(${Math.atan(.42*Math.tan(p.roll))}rad)`
}
function stuck(k){
  const e=place(k),m=MESH[k.id],len=(phone?Math.min(H*.56,W*1.1):H*.655)
  return{...anchored(k,e.x,e.y,len,Math.PI+rad(k.tilt),m.top+k.bury,tipU[k.id],{roll:k.tilt>0?-.42:.42,pitch:.1}),cut:e.y,rx:e.rx,rc:e.rc}
}
// the slab: its size on screen, and the knife lying on it
const slab=k=>{const low=H<720,h=phone?W*.62:Math.min(H*(low?.46:.52),W*.9/k.slab);return{h,w:h*k.slab,y:H*(phone?.40:low?.46:.51)}}
const flat=k=>{const m=MESH[k.id],b=slab(k),len=(phone?W*.92:b.w*(k.id==='bread'?.74:.90))/(m.bot-m.top)
  return{x:W/2-(k.id==='bread'&&!phone?b.w*.088:0)+((m.top+m.bot)/2-.5)*len,y:b.y-b.h*(k.id==='meat'?.10:.06),len,angle:Math.PI/2,roll:0,pitch:0}}
// the knife you can turn: lies across the screen, on a phone it stands
let rot=0,vel=0,tip=0,held=null,touched=false
function inspect(k){const m=MESH[k.id],mid=(m.top+m.bot)/2
  if(phone)return{...anchored(k,W*.74,H*.55,H*.60/(m.bot-m.top),rad(4),mid),shade:.9,lift:.8}
  return{...anchored(k,W*.5,H*.52,Math.min(W*(k.id==='meat'?.66:.80),H*1.5)/(m.bot-m.top),rad(87),mid),shade:.9,lift:.8}}
const along=(p,v)=>{const l=(v-.5)*p.len;return[p.x-l*sn(p.angle),p.y+l*cs(p.angle)]}
function notes(){const p=inspect(cur),m=MESH[cur.id]
  $('#notes').innerHTML=cur.pts.map(([v,h,t],i)=>{const q=m.top+(m.bot-m.top)*v,[x,y]=along(p,q),[a,z]=blade(cur,q),o=((i?z:a)-.5)*m.a*p.len
    const l=phone?0:i?Math.max(H*.05,H*.735-y-o):Math.max(H*.065,y+o-H*.31)
    return`<li class="${i?'dn':'upw'}" style="--l:${l}px;left:${x}px;top:${phone?y:y+o}px"><i></i><b>${h}</b><span>${nb(t)}</span></li>`}).join('')}
const mix=(a,b,t)=>{const o={};for(const p of ['x','y','len','angle','roll','pitch','shade','lift'])o[p]=(a[p]||0)+((b[p]||0)-(a[p]||0))*t;return o}
const clamp=t=>Math.max(0,Math.min(1,t)),sm=t=>{t=clamp(t);return t*t*(3-2*t)},seg=(a,b,x)=>clamp((x-a)/(b-a))

const QUICK=1.7                                          // how much faster the words run than the page
let out=0,outAt=0                                        // 0 in the product, 1 free
function pose(k,y){
  let s=y/H;const h=q=>(tops[q]-tops.hero)/H
  const L=h('length'),T=h('touch'),S=h('slice'),C=h('story')
  if(s<L-.1+.0){                                          // pulled out of the product, then turned flat
    const a=stuck(k),lifted={...a,y:a.y-.16*H*out},b=flat(k)
    if(out<.002)return a
    // turns level above the product while the screen stands still, then travels down with the page
    const t=seg(.06,L-1.02,s)*out,u=seg(L-1.0,L-.1,s),turn=(k.tilt>0?-1:1)*Math.PI*2,m=MESH[k.id]
    const len=Math.min(b.len*.8,H*1.05),over={...b,len,x:W/2+((m.top+m.bot)/2-.5)*len,y:H*(phone?.2:.23),roll:turn}
    const p=mix(mix(lifted,over,sm(t)),{...b,roll:turn},sm(u));p.shade=sm(seg(.45,.8,u));p.lift=1-sm(u)
    return out<.8&&t<.05?{...p,cut:a.cut,rx:a.rx,rc:a.rc}:p
  }
  if(s<L+.36){                                            // settles on the slab, then turns once to show the other side
    const b=flat(k),t=seg(L+.02,L+.34,s),up=Math.sin(Math.PI*sm(t))
    return{...b,y:b.y-up*H*.05,roll:sm(t)*Math.PI*2,shade:1,lift:up*.8}}
  if(s<T+.62){const t=sm(seg(L+.36,T-.04,s)),q=seg(T-.1,T+.62,s),b={...flat(k),shade:1,lift:0},i=inspect(k)
    const p=mix(b,{...i,roll:rot-.5+q*1.1,pitch:tip},t),v=Math.sin(Math.PI*t);p.shade*=1-.75*v;p.lift+=v*.6;return p}
  if(s<S-.36){const p=inspect(k);p.y-=(s-T-.62)*H*1.9;return{...p,roll:rot+.6,pitch:tip,shade:.9*(1-sm(seg(T+.62,T+.95,s)))}}
  if(s>S)s=S+(s-S)*QUICK
  const e=S+2.3,m=MESH[k.id],mid=(m.top+m.bot)/2
  const len=Math.min(W*(phone?1.02:.62),H*(phone?.8:1.25))/(m.bot-m.top)
  const go=sm(seg(S-.35,S+.35,s)),on=sm(seg(S+1.1,S+1.95,s)),slow=seg(S,S+1.3,s)
  const p=anchored(k,W*(-.45+.95*go+.06*(slow-.5)*2*(1-on)),H*(.74-.27*on),len*(1+.12*on),rad(90-13*on),mid,.5,{roll:-1.2+slow*2.2+on*(Math.PI*2-1),pitch:.05})
  p.shade=sm(seg(.72,1,on));p.lift=.9-.75*on
  if(s>e)p.y-=(s-e)/QUICK*H
  if(y/H>C+.02)p.gone=true
  return p
}

// ---------- the story: raw steel meets six products and takes their colour
const HOLD=.5,STEP=.56
function story(y){
  const s=(y-tops.story)/H,end=(tops.collection-tops.story)/H-1
  if(s<-1||s>end+1){stage.behind(null);return[]}
  const n=Math.max(0,Math.min(5,Math.floor((s-HOLD)/STEP))),f=clamp((s-HOLD-n*STEP)/STEP),up=Math.max(0,s-end)
  const go=n?sm(seg(0,.34,f)):1,run=n?seg(.30,.90,f):seg(0,.80,f),far=phone?.62:W/H*.5+.30
  const dir=phone?[.16,1]:[1,.20],sweep=[...dir,-far+2*far*run]
  const put=(k,x,o)=>{const m=MESH[k.id],len=(phone?H*.80:Math.min(W*.72,H*1.5))/(m.bot-m.top),an=phone?rad(24):rad(79)
    return{...anchored(k,W*(phone?.5:.53)+x*sn(an)*W*1.35,H*(phone?.47:.45)-x*cs(an)*W*1.35*(phone?1.6:1)+(s<0?-s*H:-up*H),len,an,(m.top+m.bot)/2,.5,{roll:-.38+.8*f+x*1.2,pitch:.05,shade:o.shade,lift:.35}),id:k.id,sweep:o.sweep}}
  const list=[put(K[n],go-1,{sweep,shade:run*(1-Math.abs(go-1))})]
  if(n&&go<1)list.push(put(K[n-1],go,{shade:1}))
  stage.behind(s<HOLD?null:{a:n?K[n-1].id:null,b:K[n].id,sweep,up,za:.92-.05*f,zb:.98-.06*f})
  return list
}
// letters are redrawn by the browser only when the blur really changes: steps of 2 px
const blur=(ch,k)=>{const o=k>.98?1:k<.02?0:Math.round(k*50)/50,b=o===1||o===0?0:Math.round((1-k)*8)*2;if(ch._o!==o){ch._o=o;ch.style.opacity=o}if(ch._b!==b){ch._b=b;ch.style.filter=b?`blur(${b}px)`:'none'}}
function storyDom(y){
  const s=(y-tops.story)/H;if(s<-1.05||s>5.6)return
  const c=(s-HOLD)/STEP,n=Math.floor(c)
  rawCh.forEach((e,j)=>{const q=j/rawCh.length;blur(e,sm(seg(-.55+q*.35,-.30+q*.35,s))*(1-sm(seg(HOLD-.02+q*.18,HOLD+.16+q*.18,s))))})
  marks.forEach((w,i)=>{const f=c-i,o=f>.2&&(i===5||f<1.32);w.el.style.visibility=o?'visible':'hidden';if(!o)return
    w.ch.forEach((e,j)=>{const q=j/w.ch.length;blur(e,sm(seg((i?.36:.18)+q*.22,(i?.54:.36)+q*.22,f))*(i===5?1:1-sm(seg(1+q*.1,1.16+q*.1,f))))})})
}

// ---------- scroll-driven DOM
const band=$('#band'),under=$('#under'),plate2=$('#slab'),rul=$('#ruler'),props=$('#idea')
let say=[]
const spans=t=>[...t].map(c=>c===' '?' ':`<span aria-hidden="true">${c}</span>`).join('')
$('#raw').setAttribute('aria-label','Сначала все были серыми');$('#raw').innerHTML='Сначала все были серыми'.split(' ').map(w=>`<b style="font-weight:400;white-space:nowrap">${spans(w)}</b>`).join(' ')
$('#tx').innerHTML=K.map(k=>`<p aria-label="${k.mark}">${spans(k.mark)}</p>`).join('');
const rawCh=$$('#raw span'),marks=$$('#tx p').map(el=>({el,ch:$$('span',el)}))
function dom(y){
  storyDom(y)
  let s=(y-tops.slice)/H;if(s>0)s*=QUICK;const t=(y-tops.touch)/H
  const q=(y-tops.length)/H
  if(q>-1.05&&q<1.9){const b=1-sm(seg(-.75,-.12,q));plate2.style.transform=`translate(-50%,-50%) translate3d(${b*W*.34}px,${b*H*.10}px,0) rotate(${b*7}deg)`;rul.style.opacity=props.style.opacity=sm(seg(-.14,.04,q))}
  if(t>-1.05&&t<2)$('#notes').classList.toggle('on',t>-.12)
  bar(y);table(y)
  if(s>-1.05&&s<3.4){
    // words come out of the blur letter by letter, then leave the same way
    say.forEach((w,i)=>{const a=-.12+i*.42,o=s>a&&s<a+.62;w.el.style.visibility=o?'visible':'hidden';if(!o)return
      const n=w.ch.length;w.ch.forEach((c,j)=>{const q=j/n*.16,k=sm(seg(a+q,a+q+.14,s))*(1-sm(seg(a+.36+q*.6,a+.50+q*.6,s)))
        blur(c,k)})})
    const on=sm(seg(1.12,1.95,s)),v=50*(1-on)
    band.style.clipPath=`inset(${v}% ${8*(1-on)}% ${v}% ${8*(1-on)}%)`;under.style.opacity=sm(seg(1.75,2.05,s))
  }
}
function fit(){const w=$('#length .word');w.style.fontSize='';const r=document.createRange();r.selectNodeContents(w);const t=r.getBoundingClientRect().width,m=W*.92;if(t>m)w.style.fontSize=parseFloat(getComputedStyle(w).fontSize)*m/t+'px'}
function ruler(){
  fit()
  const m=MESH[cur.id],f=flat(cur),b=slab(cur),x=v=>f.x+(.5-v)*f.len,a=x(m.sh),z=x(m.top),r=$('#ruler')
  plate2.style.cssText=`width:${b.w}px;height:${b.h}px;top:${b.y}px`
  r.style.cssText=`left:${a}px;width:${z-a}px;top:${phone?Math.min(f.y+m.a*f.len*.5+8,b.y+b.h*.5-44):b.y+b.h*.5-66}px`
  r.innerHTML=Array.from({length:cur.cm+1},(_,i)=>`<i style="left:${i/cur.cm*100}%"></i>`).join('')+`<span style="left:0">0</span><span style="left:100%;transform:translateX(-100%)">${cur.cm} см</span>`
}

// ---------- switching
// the wave starts where the new knife lands
let busy=false,wait=null,hello=null
function paint(k){
  for(const p of ['deep','mid','pale','ink','bar','floor'])root.style.setProperty('--'+p,k[p])
  $('meta[name=theme-color]').content=k.mid
}
const press=k=>$$('#dock button,#bar button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===k.id))
const chars=(el,t)=>{el.setAttribute('aria-label',t);el.innerHTML=[...t].map((c,i)=>`<span class="ch" aria-hidden="true" style="--i:${i}">${c}</span>`).join('')}
function words(k){
  $$('[data-t]').forEach(e=>{const v=k[e.dataset.t];e.textContent=typeof v==='string'?nb(v):v})
  if(stage)chars($('.name h2'),k.name)
  $('#say').innerHTML=k.tasks.map(t=>`<p>${[...t].map(c=>`<span>${c===' '?'&nbsp;':c}</span>`).join('')}</p>`).join('')
  say=$$('#say p').map(el=>({el,ch:$$('span',el)}))
  if(ready)pics(k)
  $('#turn').setAttribute('aria-label',`${k.own}. Поворачивайте нож мышью, пальцем или стрелками`)
  $('#next').textContent=`Следующий нож: ${K[(K.indexOf(k)+1)%6].name.toLowerCase()}`
  ruler();slit(k);notes()
}
const pics=k=>{plate2.src=url('slab-'+k.id+'.webp');band.style.backgroundImage=`url(${url('cut-'+k.id+'.webp')})`}
function late(){pics(cur);for(const b of $$('#hang button'))b.style.backgroundImage=`url(${url('tile-'+b.dataset.id+'.webp')})`
  $('#bag').src=url('bag.webp');$('#set').style.setProperty('--stone',`url(${url('stone.webp')})`);$('#cyl').style.setProperty('--skin',`url(${url('leather.webp')})`)
  tbl.style.backgroundImage=`url(${url((innerWidth<=820||innerWidth<=innerHeight?'tablem':'table')+'.webp')})`}
async function select(id,scroll){
  const k=by[id];if(!k)return
  if(scroll&&scrollY>4)scrollTo({top:0,behavior:'instant'})
  if(busy){wait=id;return}
  if(k===cur)return
  const old=cur;busy=true;hello=null;press(k);history.replaceState(null,'','#'+id)
  await Promise.all([stage?.add(id),loadPlate(k),loadPlate(old)])
  if(calm||!stage||!plates||scrollY>H*.12){cur=k;paint(k);words(k);busy=false;still();fallback();rot=vel=0;came=performance.now();dirty=true;return}
  tr={old,k,t0:performance.now()}
  $('#hero').classList.add('off')
}
function swap(){                                            // colours and words change together, once
  if(tr.done)return;tr.done=true;cur=tr.k;paint(cur);words(cur);$('#hero').classList.remove('off')
}
function finish(){swap();tr=null;busy=false;still();dirty=true;const w=wait;wait=null;if(w&&w!==cur.id)select(w)}
// a short synthetic knock: wood thump, steel ring. Off until the visitor asks for it.
let au=null,loud=false
function knock(k){
  if(!loud||!au)return
  const t=au.currentTime,out=au.createGain();out.gain.value=.5;out.connect(au.destination)
  const tone=(f,g,d,type='sine',to=f)=>{const o=au.createOscillator(),a=au.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(out);o.start(t);o.stop(t+d)}
  tone(150,.9,.16,'sine',52)
  const n=au.createBufferSource(),b=au.createBuffer(1,au.sampleRate*.06,au.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length)**3
  const l=au.createBiquadFilter(),g=au.createGain();l.type='lowpass';l.frequency.value=1500;g.gain.value=.7;n.buffer=b;n.connect(l).connect(g).connect(out);n.start(t)
  const f=3900-k.cm*95;[[1,.05,.9],[1.51,.03,.6],[2.76,.018,.35]].forEach(([m,v,d])=>tone(f*m,v,d))
}
$('#snd').addEventListener('click',e=>{loud=!loud;if(loud){au??=new (self.AudioContext||self.webkitAudioContext)();au.resume();knock(cur)}e.target.textContent=loud?'Звук включён':'Звук выключен';e.target.setAttribute('aria-pressed',loud)})
const bump=()=>{const p=$('#plates');p.classList.remove('hit');requestAnimationFrame(()=>p.classList.add('hit'))}
let came=0                                               // a knife changed in the middle of the page turns into place

// ---------- bottom bar
const barEl=$('#bar'),barB=$$('#bar button')
function bar(y){
  const on=y>H*.95&&y<tops.set-H*.55;barEl.classList.toggle('on',on);barEl.inert=!on
  const c=(y-tops.story)/H,st=c>HOLD-.05&&y<tops.collection-H*.3,n=Math.floor((c-HOLD)/STEP+.55)
  barB.forEach((b,i)=>b.classList.toggle('lit',st?i<n+0:b.dataset.id===cur.id))
}

// ---------- the set: knives drop into a leather roll
const EDGE=.4965,L0=.006,LW=.985,bag=$('#bag'),pk=$$('#pockets button'),put=Object.fromEntries(K.map(k=>[k.id,{on:false,at:-1e9,hit:true,lift:0}]))
const PRE={all:K.map(k=>k.id),day:['vegetables','bread','chef'],guests:['bread','cheese','meat']}
let shown=false,pack=0,packTo=0,packAt=0,hoverId=null
const gripU={},gu=k=>gripU[k.id]??=(()=>{const [a,b]=blade(k,.80);return(a+b)/2})()
function drop(id,on,wait=0){const o=put[id];if(o.on===on)return;o.on=on;o.at=performance.now()+wait;o.hit=false;dirty=true;count()}
const choose=ids=>{let i=0;for(const k of K){const on=ids.includes(k.id);if(put[k.id].on!==on)drop(k.id,on,i++*110)}}
function bagPoses(now){
  const r=bag.getBoundingClientRect();if(r.top>H*1.02||r.bottom<-H*.1)return[]
  if(!shown&&r.top+r.height*.55<H){shown=true;choose(PRE.all)}
  const list=[],cutY=r.top+r.height*EDGE
  K.forEach((k,i)=>{const o=put[k.id],t=now-o.at,m=MESH[k.id]
    if(!o.on&&(o.hit||t>420)){o.hit=true;return}
    if(o.on&&t<0){dirty=true;return}
    const x=r.left+r.width*(L0+LW*(i+.5)/6+(k.id==='chef'?.012:0)),len=r.height*(.60+.44*k.l/400)*1.02/(m.bot-m.top)*.94
    let y=r.bottom-r.height*.035+(k.id==='meat'?len*.075:0),roll=0,w=0,lift=.12
    if(o.on){const q=t/400;if(q<1){y-=(1-q*q)*(H*.9+len*.3);roll=(1-q*q)*2.4;lift=1;dirty=true}
      else{if(!o.hit){o.hit=true;knock(k);thud(i)}const z=(t-400)/1000;if(z<1){w=.035*Math.exp(-7*z)*sn(32*z);dirty=true}}}
    else{const q=Math.max(0,t)/420;y-=q*q*H*1.3+q*40;roll=q*q*1.4;lift=q;dirty=true}
    o.lift+=((hoverId===k.id&&o.on?1:0)-o.lift)*.2;if(o.lift>.01&&o.lift<.99)dirty=true;y-=o.lift*r.height*.035
    if(pack>.6||pack>0&&x>r.left+r.width*(1-rolled)-6)return
    list.push({...anchored(k,x,y,len,Math.PI+w,m.top,gu(k),{roll,pitch:.02,shade:.95,lift,cut:cutY,rx:x,rc:1e-6,pocket:true}),id:k.id})})
  return list
}
const thud=i=>{const b=pk[i];b.classList.remove('hit');requestAnimationFrame(()=>b.classList.add('hit'))}
// the roll closes from right to left around the knives
let rolled=0
const cyl=$('#cyl'),bagBox=$('#bagbox')
function packing(now){
  if(pack===packTo&&!packAt)return
  const t=clamp((now-packAt)/2300);pack=packTo?t:1-t;if(t>=1)packAt=0;dirty=true
  const w=bagBox.offsetWidth,a=pack<.66?sm(pack/.66):1,b=sm(seg(.68,1,pack)),cw=w*(.10+.105*a)
  rolled=a*(1-.10);const edge=w*(1-rolled)
  bag.style.clipPath=`inset(0 ${rolled*100}% 0 0)`;bag.style.visibility=a>.995?'hidden':'visible'
  $('#pockets').style.clipPath=`inset(-9% ${rolled*100}% -9% 0)`;$('#pockets').style.visibility=a>.995?'hidden':'visible'
  cyl.style.cssText=`${cyl.style.getPropertyValue('--skin')?`--skin:${cyl.style.getPropertyValue('--skin')};`:''}display:${pack>.004?'block':'none'};width:${cw}px;left:${edge-cw*.55}px;background-position:0 0,${edge*1.4}px 30%;transform:translateX(${b*(w*.5-edge+cw*.05)}px) rotate(${b*-9}deg);opacity:${clamp(pack*30)}`
  $('#strap').style.transform=`scaleX(${b})`
}
const setPack=v=>{if(packTo===v)return;packTo=v;packAt=performance.now()-(packAt?0:0);dirty=true;$('#set').classList.toggle('done',!!v);$('#form').inert=!!v;$('#ready').hidden=!v;pk.forEach(b=>b.disabled=!!v)}

// ---------- the last frame: the table is laid
const tbl=$('#tbl'),SPOT=()=>phone?[[287,227],[613,227],[287,500],[613,500],[287,776],[613,776]].map(([x,y])=>[x/700,(y*2720/1244+140)/3190]):[[453,197],[862,197],[1267,197],[453,604],[865,607],[1267,608]].map(([x,y])=>[x/1400,y/787])
let cam={x:0,y:0,z:1,w:1,h:1}
function table(y){
  const s=(y-tops.table)/H;if(s<-1.1||s>2.2)return
  const [iw,ih]=phone?[1530,3190]:[2720,1530],c=Math.max(W/iw,H/ih),w=iw*c,h=ih*c,i=K.indexOf(cur),[fx,fy]=SPOT()[i],t=sm(seg(-.15,.52,s))
  const z=(phone?1.75:1.95)*(1-t)+t,cl=(v,p,full)=>Math.max(p/2/(full*z),Math.min(1-p/2/(full*z),v))
  const x=cl((fx-(phone?.09:.055))*(1-t)+.5*t,W,w),v=cl(fy*(1-t)+.5*t,H,h)
  cam={x:W/2-x*w*z,y:H/2-v*h*z,w:w*z,h:h*z,z,up:s<0?-s*H:Math.max(0,s-TEND)*-H}
  tbl.style.width=w+'px';tbl.style.height=h+'px';tbl.style.transform=`translate3d(${cam.x}px,${cam.y}px,0) scale(${z})`
  dinCh.forEach((e,j)=>blur(e,sm(seg(.56+j*.012,.70+j*.012,s))))
}
const TEND=.9
function tablePoses(y){
  const s=(y-tops.table)/H;if(s<-1.05||s>TEND+1.05)return[]
  const S=SPOT();let n=0
  return K.map((k,i)=>{const own=k===cur,m=MESH[k.id],a=own?1:seg(.28+n*.055,.50+n*.055,s);if(!own)n++;if(a<=0)return null
    const e=1-a*a,len=cam.h*(phone?.128:.335)*(.62+.38*k.l/400)/(m.bot-m.top)*(1+e*.8)
    return{...anchored(k,cam.x+cam.w*S[i][0],cam.y+cam.h*S[i][1]+cam.up-e*H*.75,len,rad(k.r)+e*.5,(m.top+m.bot)/2,gu(k),{roll:e*3,shade:clamp(a*1.6-.5),lift:e*2+.05}),id:k.id,twin:true}}).filter(Boolean)
}
$('#dinner').setAttribute('aria-label','Стол накрыт');$('#dinner').innerHTML=spans('Стол накрыт');const dinCh=$$('#dinner span')
const FALL=430
function leave(k,t){const a=stuck(k),e=t*t*t+.12*t;return{...a,id:k.id,y:a.y-e*H*1.25,roll:a.roll-e*1.6}}
function fall(k,t){                                         // t in ms from the start of the fall
  const a=stuck(k)
  if(t<FALL){const u=Math.max(0,t)/FALL,g=1-u*u;return{...a,id:k.id,y:a.y-g*H*1.05,roll:a.roll+g*2.6,angle:a.angle+g*.22}}
  return sway(k,(t-FALL)/1000,.055)
}
function sway(k,q,amp,x=0){const a=stuck(k),w=amp*Math.exp(-6*q)*sn(34*q),m=MESH[k.id],e=place(k)
  return{...anchored(k,e.x+x,e.y,a.len,a.angle+w,m.top+k.bury,tipU[k.id],{roll:a.roll+w*1.4,pitch:.1}),cut:a.cut,rx:a.rx+x,rc:a.rc,id:k.id}}
function step(now){
  const {old,k,t0}=tr,t=now-t0,out=[],at=240,hit=at+FALL,len=1550
  if(t<300)out.push(leave(old,t/300))
  if(t>at)out.push(fall(k,t-at))
  if(t>hit&&!tr.hit){tr.hit=true;bump();knock(k)}
  if(t>hit+150)swap()
  const o={e:entry(),p:1-(1-clamp((t-hit)/len))**2.2},end=hit+len
  plates.draw(key(old),key(k),o)
  if(t>=end)finish()
  return out
}
let mx=0,my=0,tx=0,ty=0
// frame meter: lowers the resolution when the machine cannot keep up. F shows the number.
// A display or browser that is simply capped (30 fps in the background or in low power mode)
// gains nothing from a softer picture, so a step that does not help is taken back.
let last=0,q=1,acc=0,cnt=0,sum=0,n=0,before=0,lock=false,box=null,work=0
const setQ=v=>{q=v;stage.quality(q);plates?.quality(q);still();dirty=true}
function meter(now,live){
  const d=now-last;last=now;if(!live||d>250){sum=n=0;return}
  acc+=d;cnt++
  if(acc>400){if(box)box.textContent=`${Math.round(1000*cnt/acc)} к/с, качество ${Math.round(q*100)}%, расчёт ${work.toFixed(1)} мс`;acc=cnt=0}
  if(!loaded||d>90)return                                 // hiccups while pictures arrive say nothing about the machine
  sum+=d;if(++n<14||lock)return
  const m=sum/n;sum=n=0
  if(before){if(m>before*.75){lock=true;setQ(q/.7)}before=0;return}  // no real gain: the browser itself holds the pace
  if(m>23){good=0;if(++slow>=2&&q>.5){slow=0;before=m;if(back)lock=true;setQ(q*.7)}}
  else{slow=0;if(q<1&&!back&&++good>14){back=true;setQ(1)}}  // steady again: try the full picture once more
}
let loaded=false,slow=0,good=0,back=false
addEventListener('keydown',e=>{if(e.code!=='KeyF'||/INPUT/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;if(box){box.remove();box=null}else{box=document.createElement('div');box.style.cssText='position:fixed;left:12px;bottom:12px;z-index:99;background:#000;color:#fff;padding:6px 10px;font-size:15px';box.textContent='Счётчик кадров';document.body.append(box)}})
let run=null
// what one frame of a scene costs the video card, independent of how often the browser shows frames
function cost(){const y0=scrollY,was=q,out=[];setQ(1)
  for(const [name,list] of [['сюжет',[.9,1.75,2.3,2.45,3.0,3.3].map(c=>()=>story(tops.story+c*H))],['набор',[()=>(scrollTo({top:tops.set,behavior:'instant'}),stage.behind(null),shown||choose(PRE.all),shown=true,bagPoses(performance.now()+5000))]],['стол',[()=>(scrollTo({top:tops.table+H*.9,behavior:'instant'}),stage.behind(null),table(scrollY),tablePoses(scrollY))]]]){
    let worst=0;for(const f of list){const l=f();stage.draw(l);stage.flush();const t=performance.now();for(let i=0;i<20;i++){stage.draw(l);stage.flush()}worst=Math.max(worst,(performance.now()-t)/20)}out.push(`${name} ${worst.toFixed(1)} мс`)}
  stage.behind(null);scrollTo({top:y0,behavior:'instant'});setQ(was);return out.join(', ')}
addEventListener('keydown',e=>{if(e.code!=='KeyB'||/INPUT/.test(e.target.tagName)||e.metaKey||e.ctrlKey||run||!stage)return;run={t:0,d:[],c:cost()}})
function glide(now){
  if(!run.t){run.t=run.p=now;return}
  run.d.push(now-run.p);run.p=now;const k=(now-run.t)/7000
  scrollTo({behavior:'instant',top:tops.story+(tops.collection-tops.story-H)*Math.min(1,k)});dirty=true
  if(k>=1){const d=run.d.slice(5).sort((a,b)=>a-b),m=d.reduce((a,b)=>a+b,0)/d.length,b=document.createElement('div');b.style.cssText='position:fixed;left:12px;top:12px;z-index:99;background:#000;color:#fff;font:16px/1.3 sans-serif;padding:10px 14px'
    b.textContent=`Рисование кадра: ${run.c}. Показ сюжета: в среднем ${Math.round(1000/m)} к/с, медиана ${Math.round(1000/d[d.length>>1])}, 95% кадров не дольше ${d[Math.floor(d.length*.95)].toFixed(0)} мс, качество ${Math.round(q*100)}%`;document.body.append(b);setTimeout(()=>b.remove(),15000);run=null}
}
function frame(now){
  requestAnimationFrame(frame)
  if(!stage)return
  now=performance.now();if(run)glide(now)
  if(Math.abs(tx-mx)+Math.abs(ty-my)>.004&&true){mx+=(tx-mx)*.09;my+=(ty-my)*.09;dirty=true}
  {const to=!tr&&!hello&&scrollY>H*.035?1:0,d=clamp((now-outAt)/1000/.42);outAt=now
    if(out!==to){out=to>out?Math.min(1,out+Math.min(d,.12)*(.35+1.5*(1-out))):Math.max(0,out-Math.min(d,.12)*(.5+1.6*out));dirty=true}
    if(tr||hello)out=0}
  if(!held&&Math.abs(vel)>.0004){rot+=vel;vel*=.94;dirty=true}
  packing(now)
  {const c=(now-came)/700;if(c<1)dirty=true}
  const live=dirty||tr||hello;meter(now,live);if(!live)return
  dirty=false
  const w0=performance.now(),y=scrollY;dom(y);let list=[]
  $('#slit').style.opacity=(tr?tr.hit&&tr.done:hello?!busy:out<.3)?1:0
  if(tr){if(y>H*.15)finish();else list=step(now)}
  if(!tr&&hello){const t=now-hello;if(y>4||t>FALL+900)hello=null;else if(t>0){list=[fall(cur,t)];if(t>FALL&&busy){busy=false;bump()}}else list=[]
    if(!hello)busy=false}
  if(!tr&&!hello){const p=pose(cur,y);if(p.gone)list=[];else{const f=y<H*1.4?1:.55;const c=clamp((now-came)/700);if(c<1){const e=(1-c)**3;p.roll-=e*3.4;p.x+=e*W*.10}p.roll+=mx*.16*f;p.pitch+=my*.06*f;list=[{...p,id:cur.id}]}
    list.push(...story(y).map(o=>(o.roll+=mx*.10,o.pitch+=my*.04,o)))
    if(y>tops.set-H*1.05&&y<tops.table)list.push(...bagPoses(now));if(y>tops.table-H*1.05)list.push(...tablePoses(y))}else stage.behind(null)
  stage.draw(list);work=work*.9+(performance.now()-w0)*.1
}
function fallback(){if(stage)return;const i=$('#still')||Object.assign(document.createElement('img'),{id:'still',alt:''});i.src=url('knife-'+cur.id+'.webp');const e=entry();i.style.cssText=`position:absolute;left:${e.x}px;top:${e.y-H*.56}px;height:${H*.62}px;transform:translateX(-50%) rotate(${180+cur.tilt}deg);z-index:1`;$('#heroPin').insertBefore(i,$('#slit'))}

// ---------- events
$('#dock').addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(b.dataset.id)})
$('#bar div').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const far=scrollY>tops.slice+H*.9;select(b.dataset.id,far)})
$('#hang').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.dataset.id===cur.id?scrollTo({top:0,behavior:'instant'}):select(b.dataset.id,true)})
$('#next').addEventListener('click',()=>select(K[(K.indexOf(cur)+1)%6].id,true))
addEventListener('keydown',e=>{if(/INPUT/.test(e.target.tagName)||e.target.id==='turn'||scrollY>H*.6)return;const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d)select(K[(K.indexOf(cur)+d+6)%6].id)})
let sx=null,sy=0
$('#heroPin').addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true})
$('#heroPin').addEventListener('touchend',e=>{if(sx==null)return;const d=e.changedTouches[0].clientX-sx,v=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(d)>48&&Math.abs(d)>Math.abs(v)*1.6&&scrollY<H*.3)select(K[(K.indexOf(cur)+(d<0?1:-1)+6)%6].id)},{passive:true})
addEventListener('scroll',()=>{dirty=true;if(!stage)dom(scrollY)},{passive:true})
addEventListener('resize',measure)
if(matchMedia('(hover:hover)').matches&&!calm)addEventListener('pointermove',e=>{tx=e.clientX/W*2-1;ty=e.clientY/H*2-1},{passive:true})
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(by[id])select(id,true)})
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();const t=a.hash==='#top'?0:$(a.hash).getBoundingClientRect().top+scrollY;scrollTo({top:a.hash==='#length'?t+2:t,behavior:calm?'instant':'smooth'})})
const inbag=()=>K.filter(k=>put[k.id].on),many=n=>`${n}\u00a0${n===1?'нож':n<5?'ножа':'ножей'}`
function count(){const l=inbag(),n=l.length;$('#sum').textContent=n===6?'Вся коллекция, 6\u00a0ножей':n?`В наборе ${many(n)}`:'Чехол пока пустой'
  pk.forEach((b,i)=>{const on=put[K[i].id].on;b.setAttribute('aria-pressed',on);$('small',b).textContent=on?K[i].cm+' см':'Вложить'})
  for(const b of $$('#pre button'))b.setAttribute('aria-pressed',PRE[b.dataset.p].length===n&&PRE[b.dataset.p].every(i=>put[i].on))}
$('#pockets').addEventListener('click',e=>{const b=e.target.closest('button');if(b)drop(b.dataset.id,!put[b.dataset.id].on)})
for(const b of pk){b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hoverId=b.dataset.id;dirty=true}});b.addEventListener('pointerleave',()=>{hoverId=null;dirty=true})}
$('#pre').addEventListener('click',e=>{const b=e.target.closest('button');if(b)choose(PRE[b.dataset.p])})
$('#form').addEventListener('submit',e=>{e.preventDefault();const m=$('#msg'),n=inbag().length
  if(!n){m.textContent='Сначала вложите в чехол хотя бы один нож.';return}
  if(!$('#who').value.trim()){m.textContent='Напишите имя.';$('#who').focus();return}
  if($('#tel').value.replace(/\D/g,'').length<10){m.textContent='Проверьте телефон, в нём меньше десяти цифр.';$('#tel').focus();return}
  m.textContent='';$('#got').textContent=nb(`В чехле ${many(n)}. Это демонстрация, заявка никуда не отправлена.`);setPack(1);$('#undo').focus({preventScroll:true})})
$('#undo').addEventListener('click',()=>{setPack(0);$('#msg').textContent=nb('Форма демонстрационная, данные никуда не отправляются.')})
// turning the knife
const tn=$('#turn');let px=0,py=0
tn.addEventListener('pointerdown',e=>{held=e.pointerId;px=e.clientX;py=e.clientY;vel=0;tn.setPointerCapture(held);tn.classList.add('used')})
tn.addEventListener('pointermove',e=>{if(held!==e.pointerId)return;const dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;vel=(phone?dx:dy+dx*.6)*.011;rot+=vel;tip=Math.max(-.35,Math.min(.35,tip+(phone?0:dx*.0009)));dirty=true})
for(const n of ['pointerup','pointercancel'])tn.addEventListener(n,()=>held=null)
tn.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();vel=d*.05;tn.classList.add('used');dirty=true})

// ---------- start
const first=by[location.hash.slice(1)];if(first)cur=first
press(cur);paint(cur);words(cur);count()
document.fonts?.ready.then(measure)
measure();dom(scrollY)
;(async()=>{
  const ld=$('#load')
  const hide=()=>{ready=true;late();ld.classList.add('off');setTimeout(()=>ld.remove(),700)}
  try{
    const files=['tex_'+cur.id+'.webp','det_'+cur.id+'.jpg','shade_'+cur.id+'.jpg',(phone?'herom-':'hero-')+cur.id+'.webp']
    await Promise.all(files.map(blob))
    const s=await K3.createStage($('#stage'),MESH,blob)
    await s.add(cur.id);await loadPlate(cur);lp(1e9)
    stage=s;ready=true;root.classList.add('gl');measure();chars($('.name h2'),cur.name)
    if(!calm&&scrollY<10&&!busy){busy=true;hello=performance.now()+520}
    hide();requestAnimationFrame(frame)
    // the rest arrives while the first knife is being looked at: neighbours first
    const i=K.indexOf(cur),order=[1,5,2,4,3].map(d=>K[(i+d)%6])
    await new Promise(r=>setTimeout(r,1500))
    for(const k of order){await Promise.all([s.add(k.id),loadPlate(k)]);dirty=true;await new Promise(r=>setTimeout(r,60))}
    for(const k of K){await s.photo(k.id,blob('macro-'+k.id+'.webp'));dirty=true}
    setTimeout(()=>loaded=true,400)
  }catch(e){console.warn(e);hide();if(!stage)fallback()}
})()
self.SK={select,drop,setPack,tops,get H(){return H},go:y=>{scrollTo(0,y*H);dirty=true},get cur(){return cur}}
}
