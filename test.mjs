import assert from 'node:assert/strict'
import db from './db.mjs'
import {search,hint} from './search.mjs'
import {readFileSync} from 'node:fs'
const manifest=JSON.parse(readFileSync(new URL('./manifest.json',import.meta.url)))
assert.equal(manifest.manifest_version,3)
assert.equal(db.length,1962)
assert.equal(new Set(db.map(x=>x[2])).size,db.length)
for(const row of db){
 assert.equal(search(row[2])[0],row,row[2])
 assert.ok(row[1]&&row.length===6)
}
assert.equal(search('A1660')[0][1],'iPhone 7')
assert.equal(search('SM-A1660')[0][1],'Galaxy A16 5G')
assert.equal(search('SM-S928B/DS')[0][1],'Galaxy S24 Ultra')
assert.equal(search('S938U1')[0][3],'США · открытый рынок')
assert.equal(search('G1MNW')[0][3],'Австралия, США')
assert.equal(search('16пм').length,4)
assert.equal(search('Pixel 9 Pro').length,3)
assert.equal(search('А3084')[0][4],'Только eSIM')
assert.equal(search('A3297')[0][4],'2 × nano-SIM')
assert.equal(search('A3296')[0][4],'nano-SIM + eSIM')
assert.equal(search('A3525')[0][4],'Только eSIM')
assert.equal(search('GLBW0')[0][4],'Только eSIM')
assert.equal(search('A9999').length,0)
assert.equal(search('256GB · A3297, SM-S928B/DS G1MNW').length,3)
assert.equal(hint('MG464LL/A')[1],'США')
assert.equal(hint('SM-S938B EUX')[1],'Европа')
console.log('OK ·',db.length,'кодов, фильтры, региональные версии и SIM')
class Element{
 constructor(){this.children=[];this.value='';this.style={};this.classList={toggle(){}}}
 setAttribute(){}
 focus(){}
 select(){}
 replaceChildren(...v){this.children=v}
 append(...v){this.children.push(...v)}
}
const els={}
globalThis.document={createElement:()=>new Element(),getElementById:id=>els[id]??=new Element()}
let copied
Object.defineProperty(navigator,'clipboard',{value:{writeText:s=>{copied=s}}})
await import('./ui.mjs')
els.q.value='A3296 A3297'
els.q.oninput()
assert.equal(els.list.children.length,2)
const actions=i=>els.list.children[i].children.at(-1).children
await actions(0)[0].onclick()
assert.match(copied,/A3296/)
actions(0)[2].onclick()
actions(1)[2].onclick()
els.pins.onclick()
assert.equal(els.title.textContent,'Сравнение')
actions(1)[1].onclick()
assert.equal(els.list.children.length,4)
console.log('OK · имитация окна, копирования, сравнения и всех версий')
