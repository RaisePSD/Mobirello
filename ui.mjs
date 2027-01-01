import db from './db.mjs'
import {search,hint,brands} from './search.mjs'
const $=id=>document.getElementById(id)
const node=(tag,text,cls='')=>{
 const el=document.createElement(tag)
 el.textContent=text
 el.className=cls
 return el
}
const button=(text,action)=>{
 const el=node('button',text)
 el.onclick=action
 return el
}
const q=$('q'),pins=new Set()
let filter=-1,compare=false,limit=20
$('total').textContent=db.length.toLocaleString('ru')+' кода · офлайн'
function choose(text){
 q.value=text
 filter=-1
 change()
 q.focus()
 q.select()
}
function card(row){
 const [b,name,id,region,sim,net]=row
 const box=node('article','')
 const top=node('div','','meta')
 const status=!region?'Регион не указан':b===2?'Оценка по суффиксу':b===1?'Google Pixel':'Apple'
 top.append(node('code',id),node('span',status))
 const area=region?(b===2?'Предположительно · ':'')+region:'Проверьте страну по маркировке'
 const info=[sim||(b===2?'SIM · сверьте SKU и лоток':'SIM · уточните на устройстве'),net].filter(Boolean).join('  ·  ')
 box.append(top,node('h2',name),node('p',area),node('div',info,'meta'))
 if(b===2)box.append(node('div','Для уточнения рынка проверьте CSC.','meta'))
 const line=node('div','','actions')
 const copy=button('Копировать',async()=>{
  try{
   await navigator.clipboard.writeText([name+' · '+id,area,info].join('\n'))
   copy.textContent='Скопировано'
   setTimeout(()=>copy.textContent='Копировать',1300)
  }catch{copy.textContent='Выделите текст'}
 })
 line.append(copy,button('Все версии',()=>choose(name)),button(pins.has(row)?'Убрать':'+ Сравнить',()=>{
  if(pins.has(row))pins.delete(row)
  else if(pins.size<3)pins.add(row)
  else { $('title').textContent='Уже выбраны 3 версии';return }
  if(!pins.size)compare=false
  render()
 }))
 box.append(line)
 return box
}
function render(){
 const s=q.value.trim()
 $('tabs').replaceChildren(...['Все',...brands].map((label,i)=>{
  const el=button(label,()=>{filter=i-1;change()})
  el.classList.toggle('selected',filter===i-1)
  el.setAttribute('aria-pressed',String(filter===i-1))
  return el
 }))
 const tip=compare?null:hint(s)
 $('tip').hidden=!tip
 if(tip)$('tip').replaceChildren(node('strong',tip[0]),node('p',tip[1]),node('div',tip[2],'meta'))
 const home=!compare&&!s&&filter===-1
 const results=compare?[...pins]:home?[]:search(s,filter)
 $('pins').hidden=!pins.size
 $('pins').textContent=compare?'Назад':'Сравнить · '+pins.size
 $('title').textContent=compare?'Сравнение':home?'Популярные запросы':tip&&!results.length?'Справка':'Найдено · '+results.length
 const list=$('list')
 list.replaceChildren()
 if(home){
  for(const sample of ['iPhone 16 Pro Max','S25 Ultra','Pixel 9 Pro','A3525','SM-S928B/DS','G1MNW','LL/A','EUX']){
   list.append(button(sample,()=>choose(sample)))
  }
  const help=node('article','')
  help.style.marginTop='14px'
  help.append(node('h2','Проверьте версию перед выдачей'),node('p','Вставьте код с коробки или несколько кодов через пробел. Сравните рынки и типы SIM.'))
  list.append(help)
 }else if(!results.length&&!tip){
  list.append(node('p','Совпадений нет. Проверьте фильтр и символы O и 0. Для iPhone используйте A‑номер, для Galaxy — SM‑код.'))
 }
 list.append(...results.slice(0,limit).map(card))
 $('more').hidden=limit>=results.length
}
function change(){compare=false;limit=20;render()}
$('pins').onclick=()=>{compare=!compare;render()}
$('more').onclick=()=>{limit+=20;render()}
q.oninput=change
render()
