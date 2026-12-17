
'use strict';
const q=(s,n=document)=>n.querySelector(s), qa=(s,n=document)=>[...n.querySelectorAll(s)], params=new URLSearchParams(location.search);
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), fmt=new Intl.NumberFormat('ru-RU'), base='https://bentoprom.biz/ru/';
const packs={mkr:{label:'МКР-1 · 1 000 кг',kg:1000,step:1,def:1,unit:'уп.'},sack:{label:'Бумажный мешок · 35 кг',kg:35,step:1,def:1,unit:'уп.'},kg:{label:'Запрашиваемая масса, кг',kg:1,step:10,def:100,unit:'кг'},m3:{label:'Запрашиваемый объём, м³',kg:null,step:1,def:1,unit:'м³'}};
const products=[
 ['medium','Бентокон «Медиум»','Натриевый бентонит','drill','Буровые растворы',['mkr','sack'],'Бентонит для буровых растворов при бурении, в том числе горизонтальном, проходке тоннелей и строительстве стен в грунте.','API 13A, секция 11 ОСМА','production/good/1409667620.html'],
 ['p1t1a','Бентопорошок П1Т1А','Формовочные глины','foundry','Литейное производство',['mkr'],'Материал для изготовления формовочных смесей в литейном производстве.','ГОСТ 28177-89','production/good/1465910271.html'],
 ['cryo','Перлит для криоизоляции','Вспученный песок','cryo','Криогенное оборудование',['m3'],'Вспученный перлитовый песок для теплоизоляции криогенного оборудования.','Типы А и Б','production/good/1421064177.html'],
 ['sorbent','Перлитовые сорбенты','Порошки и гранулы','sorb','Сбор нефтепродуктов',['kg'],'Модифицированные сорбенты на основе вспученного перлита для сбора нефтепродуктов.','Порошковая и гранулированная формы','technology/technosorbent.html'],
 ['filter','Фильтроперлит (+++)','Фильтровальный порошок','sorb','Фильтрация',['kg'],'Вспомогательный материал для образования намывного слоя при фильтрации, в частности растительных масел и вин.','Марки А, Б, В, Г и Д','production/good/1682524740.html'],
 ['concrete','Перлитобетон-Л','Сухая смесь','build','Теплоизоляция',['kg'],'Сухая смесь для получения теплоизоляционного перлитобетона.','Теплоизоляционный бетон','technology/technobetonperlite.html']
].map(([id,name,sub,use,activity,pkg,txt,spec,url])=>({id,name,sub,use,activity,pkg,txt,spec,url}));
const byID=Object.fromEntries(products.map(p=>[p.id,p]));
const order=q('#order'), specs=q('#spec'), draftPanel=q('#draft'), orderText=q('#order-text'), lines=q('#order-lines'), summary=q('#order-summary'), stage=q('#stage'), badge=q('#badge');
const cat=q('#products'), search=q('#search'), menu=q('#menu'), nav=q('#nav');
const safeQty=(x,fallback=1)=>Number.isFinite(Number(x))&&Number(x)>=1?Math.min(999999,Math.floor(+x)):fallback;
const STORAGE='bentoprom_demo_cart_v1';
let cart=[], use=['drill','foundry','sorb','build','cryo'].includes(params.get('use'))?params.get('use'):'all';
try{
 const original=JSON.parse(localStorage.getItem(STORAGE)||'[]'), seen=new Set();
 if(Array.isArray(original))cart=original.filter(r=>r&&Object.hasOwn(byID,r.id)&&byID[r.id].pkg.includes(r.pack)&&!seen.has(r.id)&&seen.add(r.id)).map(r=>({id:r.id,pack:r.pack,qty:safeQty(r.qty)}));
}catch{}
const save=()=>{try{localStorage.setItem(STORAGE,JSON.stringify(cart))}catch{}};
const get=id=>cart.find(r=>r.id===id);
const norm=x=>String(x).toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]/g,'');
const packLabel=p=>p.pkg.some(k=>k==='kg'||k==='m3')?'Уточняется у поставщика':p.pkg.map(k=>packs[k].label).join(' / ');
const subtotal=r=>fmt.format(packs[r.pack].kg===null?r.qty:r.qty*packs[r.pack].kg)+(packs[r.pack].kg===null?' м³':' кг');
let ti, messageSeq=0;
function notify(msg){
 if(order.open){q('#order-live').textContent=msg;return;}
 const t=q('#toast');clearTimeout(ti);const seq=++messageSeq;t.textContent=msg;t.classList.add('show');
 ti=setTimeout(()=>{t.classList.remove('show');setTimeout(()=>{if(seq===messageSeq)t.textContent=''},270);},2450);
}
function pulse(){badge.classList.remove('pulse');void badge.offsetWidth;badge.classList.add('pulse')}
function fly(button){
 if(reduce.matches||!Element.prototype.animate)return;
 const s=button.getBoundingClientRect(), e=badge.getBoundingClientRect(), x=s.left+s.width/2-15,y=s.top+s.height/2-15,dx=e.left+e.width/2-15-x,dy=e.top+e.height/2-15-y;
 const n=document.createElement('span');n.className='fly';n.textContent='+';n.setAttribute('aria-hidden','true');Object.assign(n.style,{left:x+'px',top:y+'px'});document.body.appendChild(n);
 const anim=n.animate([{transform:'scale(1)'},{transform:'translate('+dx*.65+'px,'+(dy*.65-29)+'px) scale(.93)',offset:.65},{transform:'translate('+dx+'px,'+dy+'px) scale(.2)',opacity:0}],{duration:540,easing:'cubic-bezier(.28,.65,.3,1)'});anim.onfinish=()=>{n.remove();pulse()};anim.oncancel=()=>n.remove();
}
function updateButtons(){
 badge.textContent=cart.length;q('[data-open]').setAttribute('aria-label','Открыть запрос КП: '+cart.length+' поз.');
 qa('[data-add]').forEach(b=>{const added=!!get(b.dataset.add);b.classList.toggle('added',added);b.textContent=added?'В запросе ✓':'В запрос';b.setAttribute('aria-label',(added?'Открыть запрос с материалом: ':'Добавить в запрос: ')+byID[b.dataset.add].name);});
}
function renderCatalog(){
 if(!cat)return;
 const wanted=norm(search.value), matches=products.filter(p=>(use==='all'||use===p.use)&&norm(p.name+p.sub+p.activity+p.txt).includes(wanted));
 q('#result-count').textContent='Найдено позиций: '+matches.length;
 qa('[data-use]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.use===use)));
 if(!matches.length){cat.innerHTML='<p style="margin-block:12px">Ничего не найдено. Проверьте название или фильтры.</p><button type="button" class="ghost" data-reset>Сбросить поиск</button>';return;}
 cat.innerHTML='<div class="tablehead" aria-hidden="true"><span>Материал</span><span>Назначение</span><span>Упаковка</span><span>Запрос КП</span></div>'+matches.map((p,i)=>
  '<article class="prod" style="animation-delay:'+i*30+'ms"><div><h3>'+p.name+'</h3><p class="prod-sub">'+p.sub+'</p></div><p class="prod-use">'+p.activity+'</p><p class="prod-pack">'+packLabel(p)+'</p><div class="prod-act"><button class="ghost" type="button" data-add="'+p.id+'">В запрос</button><button class="under" type="button" data-spec="'+p.id+'" aria-label="Характеристики: '+p.name+'">Характеристики</button></div></article>'
 ).join('');updateButtons();
}
function draftText(){
 return 'Запрос коммерческого предложения\n\nПрошу уточнить условия поставки по позициям:\n'+cart.map((r,i)=>{
  const p=packs[r.pack], name=byID[r.id].name;
  return (i+1)+'. '+name+' — '+(p.unit==='уп.'?fmt.format(r.qty)+' уп. ('+p.label+'), всего '+subtotal(r):subtotal(r)+'; фасовку уточнить')+'.';
 }).join('\n')+'\n\nПросьба указать цену, наличие, минимальную партию, сроки и условия доставки.\n\nЧерновик подготовлен локально; запрос не отправлен.';
}
function sum(animate=false){
 const mass=cart.reduce((a,r)=>a+(packs[r.pack].kg||0)*r.qty,0);
 const vol=cart.reduce((a,r)=>a+(packs[r.pack].kg===null?r.qty:0),0);
 summary.textContent=cart.length?'Позиций: '+cart.length+(mass?'  ·  Масса: '+fmt.format(mass)+' кг':'')+(vol?'  ·  Объём: '+fmt.format(vol)+' м³':''):'';
 if(animate){summary.classList.remove('flash');void summary.offsetWidth;summary.classList.add('flash');}
 stage.disabled=!cart.length;
 if(!cart.length)draftPanel.hidden=true;
 if(!draftPanel.hidden)orderText.value=draftText();
 qa('.progress li').forEach((el,i)=>el.classList.toggle('on',i===0||i===1&&cart.length>0||i===2&&!draftPanel.hidden));
}
function renderOrder(){
 if(!cart.length)lines.innerHTML='<p class="muted">Список пока пуст. Откройте каталог и добавьте нужные материалы.</p><a class="under" href="catalog.html">Открыть каталог</a>';
 else lines.innerHTML=cart.map(r=>{
  const p=byID[r.id];
  return '<article class="order-line" data-row="'+r.id+'"><div class="order-begin"><h3>'+p.name+'</h3><button class="remove" data-remove="'+r.id+'" type="button" aria-label="Убрать: '+p.name+'">Убрать</button></div><label class="pack">Фасовка<select data-pack="'+r.id+'" aria-label="Фасовка: '+p.name+'">'+p.pkg.map(k=>'<option value="'+k+'" '+(k===r.pack?'selected':'')+'>'+packs[k].label+'</option>').join('')+'</select></label><div class="quantity"><span>Количество, '+packs[r.pack].unit+'</span><div class="stepper"><button data-adjust="-1" type="button" aria-label="Уменьшить количество: '+p.name+'">−</button><input type="number" min="1" max="999999" inputmode="numeric" data-qty="'+r.id+'" value="'+r.qty+'" aria-label="Количество: '+p.name+'"><button data-adjust="1" type="button" aria-label="Увеличить количество: '+p.name+'">+</button></div></div><p class="line-sum">Итого по позиции: '+subtotal(r)+'</p></article>';
 }).join('');
 sum();
}
function setQty(id,n,input,commit=true){
 const r=get(id);if(!r)return;
 r.qty=safeQty(n,1);if(input&&commit)input.value=r.qty;
 const line=q('[data-row="'+id+'"] .line-sum');if(line)line.textContent='Итого по позиции: '+subtotal(r);
 sum(true);save();if(commit)notify(byID[id].name+': '+subtotal(r));
}
function openOrder(){
 if(specs.open)specs.close();
 if(!order.open){draftPanel.hidden=true;renderOrder();order.showModal();}
}
function showSpecs(id){
 const p=byID[id];q('#spec-cat').textContent=p.activity;q('#spec-h').textContent=p.name;
 q('#spec-body').innerHTML='<p>'+p.txt+'</p><dl class="stats"><div><dt>По данным производителя</dt><dd>'+p.spec+'</dd></div><div><dt>Упаковка</dt><dd>'+packLabel(p)+'</dd></div></dl><div class="actions"><button type="button" class="solid" data-add="'+id+'">В запрос</button><a class="under" target="_blank" rel="noopener" href="'+base+p.url+'">Источник производителя ↗</a></div>';
 updateButtons();specs.showModal();
}
function sample(){
 if(cart.length){openOrder();notify('У вас уже есть черновик. Ваш список сохранён.');return;}
 cart=[{id:'medium',pack:'sack',qty:12},{id:'p1t1a',pack:'mkr',qty:2}];save();updateButtons();pulse();openOrder();notify('Пример: 12 мешков и 2 МКР.');
}
menu.onclick=()=>{const v=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',!v);nav.classList.toggle('open',!v);};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'&&!order.open&&!specs.open){menu.click();menu.focus();}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
 if('close' in d){b.closest('dialog').close();return;}
 if('open' in d){openOrder();return;}
 if(d.use){use=d.use;renderCatalog();return;}
 if('reset' in d){search.value='';use='all';renderCatalog();search.focus();return;}
 if(d.spec){showSpecs(d.spec);return;}
 if(d.add){
  const id=d.add,p=byID[id],pack=p.pkg[0];
  if(get(id)){openOrder();return;}
  cart.push({id,pack,qty:packs[pack].def});save();
  if(specs.open){openOrder();notify('Добавлено: '+p.name);}
  else{fly(b);notify('Добавлено в запрос: '+p.name);}
  updateButtons();pulse();return;
 }
 if(d.adjust){
  const id=b.closest('[data-row]').dataset.row,r=get(id);
  if(r)setQty(id,Math.max(1,r.qty+Number(d.adjust)*packs[r.pack].step),q('[data-qty="'+id+'"]'));return;
 }
 if(d.remove){
  const row=b.closest('[data-row]');if(row.classList.contains('removing'))return;
  const done=()=>{cart=cart.filter(r=>r.id!==d.remove);save();renderOrder();updateButtons();(q('[data-remove]',order)||q('[data-close]',order)).focus();notify('Позиция удалена: '+byID[d.remove].name);};
  if(reduce.matches)done();else{row.classList.add('removing');setTimeout(done,230);}return;
 }
 if(d.copy){
  const field=document.getElementById(d.copy);
  const mark=()=>{b.textContent='Скопировано';setTimeout(()=>{b.textContent='Скопировать'},1400);};
  const fallback=()=>{field.focus();field.select();if(document.execCommand('copy'))mark();else b.textContent='Текст выделен';};
  if(navigator.clipboard&&isSecureContext)navigator.clipboard.writeText(field.value).then(mark,fallback);else fallback();return;
 }
 if(d.download){
  const field=document.getElementById(d.download);if(!field.value)return;
  const href=URL.createObjectURL(new Blob(['\ufeff',field.value],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');
  a.href=href;a.download=d.download==='service-text'?'bentoprom-service.txt':'bentoprom-zapros-kp.txt';a.click();setTimeout(()=>URL.revokeObjectURL(href),3000);
 }
});
document.addEventListener('input',e=>{const d=e.target.dataset;if(d.qty&&e.target.valueAsNumber>=1)setQty(d.qty,e.target.value,null,false);});
document.addEventListener('change',e=>{
 const d=e.target.dataset;
 if(d.qty){setQty(d.qty,e.target.value,e.target);return;}
 if(d.pack){
  const r=get(d.pack);if(!r||!byID[d.pack].pkg.includes(e.target.value))return;
  r.pack=e.target.value;const row=q('[data-row="'+r.id+'"]');
  q('.quantity span',row).textContent='Количество, '+packs[r.pack].unit;setQty(r.id,r.qty,q('[data-qty]',row));
 }
});
stage.addEventListener('click',()=>{if(cart.length){draftPanel.hidden=false;sum();orderText.focus({preventScroll:true});draftPanel.scrollIntoView({block:'nearest',behavior:reduce.matches?'auto':'smooth'});}});
for(const dlg of [order,specs])dlg.addEventListener('click',e=>{if(e.target===dlg){const bounds=dlg.getBoundingClientRect();if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)dlg.close();}});
if(cat){
 renderCatalog();search.addEventListener('input',renderCatalog);q('#sample').addEventListener('click',sample);
 if(params.get('demo')==='1'){const url=new URL(location.href);url.searchParams.delete('demo');history.replaceState(null,'',url);requestAnimationFrame(sample);}
}
const phase=q('.phase-text');
if(phase){
 const phases=[['Подготовка площадки','Уточняют, где разместить мобильную установку и как организовать доступ к месту загрузки. Условия согласовывают для конкретного объекта.'],['Вспучивание и подача','На мобильной установке вспучивают подготовленное сырьё и подают перлит непосредственно к месту загрузки.'],['Проверка материала','Показатели вспученного перлита проверяют на объекте с помощью передвижной лаборатории.']];
 qa('[data-phase]').forEach(b=>b.onclick=()=>{
  if(b.getAttribute('aria-pressed')==='true')return;
  qa('[data-phase]').forEach(a=>a.setAttribute('aria-pressed',String(a===b)));
  const i=+b.dataset.phase;phase.classList.remove('animate');void phase.offsetWidth;
  phase.innerHTML='<p class="eyebrow">Этап 0'+(i+1)+'</p><h3>'+phases[i][0]+'</h3><p>'+phases[i][1]+'</p>';phase.classList.add('animate');
 });
 q('#service-build').onclick=()=>{
  const text=q('#service-text');q('#service-draft').hidden=false;text.value='Запрос по выездной криогенной изоляции\n\nОборудование: '+q('#equipment').value+'.\nЗадача: '+q('#job').value+'.\n\nПросьба уточнить, какие данные по объёму, региону, доступу к месту загрузки и условиям работ нужны для оценки.\n\nЧерновик подготовлен локально; запрос не отправлен.';text.focus();
 };
}
if('IntersectionObserver' in window){
 document.body.classList.add('js');
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
 qa('.reveal').forEach(el=>io.observe(el));
}
const specimen=q('.specimen-img');
if(specimen){
 let ticket=null;
 const drift=()=>{ticket=null;if(reduce.matches){specimen.style.removeProperty('--drift');return;}
  const t=specimen.getBoundingClientRect().top;if(t>-specimen.offsetHeight&&t<innerHeight)specimen.style.setProperty('--drift',Math.max(-8,Math.min(8,-t*.024))+'px');
 };
 window.addEventListener('scroll',()=>{if(ticket===null)ticket=requestAnimationFrame(drift)},{passive:true});reduce.addEventListener('change',drift);
}
updateButtons();

