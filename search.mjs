import db from './db.mjs'
export const brands=['iPhone','Pixel','Samsung']
const suffix={LL:'США',CH:'Материковый Китай',J:'Япония',KH:'Южная Корея',HN:'Индия',VC:'Канада',AE:'ОАЭ (iPhone 16)',AH:'ОАЭ или Саудовская Аравия',BR:'Бразилия',VN:'Вьетнам (iPhone 16)',ZA:'Гонконг или Сингапур в зависимости от поколения',ZP:'Тайвань, Таиланд и другие рынки Азии. У старых моделей возможен Гонконг',X:'Австралия, Новая Зеландия или страны Азии',ZD:'Европа',QN:'Великобритания, Ирландия и страны Северной Европы',RU:'Россия',RS:'Россия',B:'Великобритания или Ирландия',F:'Франция'}
const csc={EUX:'Европа',EUY:'Европа',DBT:'Германия',XEF:'Франция',BTU:'Великобритания',XAA:'США',ATT:'США · AT&T',TMB:'США · T-Mobile',VZW:'США · Verizon',XAC:'Канада',INS:'Индия',INU:'Индия',XSG:'ОАЭ',KSA:'Саудовская Аравия',THL:'Таиланд',XXV:'Вьетнам',XSP:'Сингапур',SER:'Россия',SKZ:'Казахстан',CAU:'Кавказ',SEK:'Украина',KOO:'Южная Корея',TGY:'Гонконг',CHC:'Материковый Китай',BRI:'Тайвань',XSA:'Австралия',TUR:'Турция',ILO:'Израиль',MID:'Ирак',XID:'Индонезия',XME:'Малайзия',ZTO:'Бразилия',EUA:'Европа'}
export function hint(s){
 const t=s.toUpperCase().trim()
 const part=t.match(/(?:^|\s)([A-Z0-9]{5})?([A-Z]{1,2})\/A(?:\s|$)/)?.[2]
 if(part)return ['Артикул Apple · '+part+'/A',suffix[part]||'Суффикс отсутствует в базе','Регион ориентировочный. Для проверки SIM введите номер Axxxx.']
 const code=t.split(/[\s,;/]+/).find(x=>Object.hasOwn(csc,x))
 if(code)return ['Samsung CSC · '+code,csc[code],'Код прошивки может отличаться от страны продажи.']
}
const normalize=s=>s.toLowerCase().replace(/ё/g,'е').replace(/айфон/g,'iphone').replace(/самсунг/g,'samsung').replace(/пиксель/g,'pixel').replace(/ультра/g,'ultra').replace(/про/g,'pro').replace(/макс/g,'max').replace(/(\d+)\s*(пм|pm)/g,'$1promax').replace(/плюс|[+]/g,'plus').replace(/[\s-]/g,'')
const code=s=>s.toUpperCase().replace(/[АВЕКМНОРСТУХ]/g,x=>'ABEKMHOPCTYX'['АВЕКМНОРСТУХ'.indexOf(x)]).replace(/[-‑–\s]/g,'').replace(/\/DSN?$/,'')
const exact=new Map(),index=db.map(row=>{
 const [b,n,id,r,sim,net]=row
 exact.set(code(id),row)
 if(id.startsWith('SM-')&&!exact.has(code(id.slice(3))))exact.set(code(id.slice(3)),row)
 return {row,key:normalize([brands[b],n,id,r,sim,net].join(' ')),name:normalize(n)}
})
export function search(q,brand=-1){
 const s=q.trim(),direct=exact.get(code(s))
 const found=direct?[direct]:[...new Set(s.split(/[\s,;:()]+/).map(x=>exact.get(code(x))).filter(Boolean))]
 if(found.length)return found.filter(x=>brand<0||brand===x[0])
 if(hint(s)||/^\d{6,}$/.test(s))return []
 const full=db.filter(row=>row[1].toLowerCase()===s.toLowerCase()&&(brand<0||brand===row[0]))
 if(full.length&&s.toLowerCase()!=='iphone'&&s.toLowerCase()!=='pixel')return full
 const words=s.split(/\s+/).map(normalize).filter(Boolean)
 const normalized=normalize(s)
 return index.filter(x=>(brand<0||x.row[0]===brand)&&words.every(w=>x.key.includes(w)))
 .sort((a,b)=>Number(b.name===normalized)-Number(a.name===normalized)||collator.compare(b.name,a.name))
 .map(x=>x.row)
}
const collator=new Intl.Collator('en',{numeric:true})
