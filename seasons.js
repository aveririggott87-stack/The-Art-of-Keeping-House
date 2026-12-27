// The Wheel follows the user's local calendar, using fixed traditional festival dates
// and consistent representative equinox/solstice dates (not astronomical instants).
export const festivals=[
 {id:'Yule',date:[12,21],icon:'❄',theme:'Restoring warmth',color:'#8aa4b2',image:'yule.webp',items:['Evergreen charm','Solstice candle','Winter moonstone','Silver wreath','Starlit pinecone','Yule lantern'],upgrade:'Solstice lanterns'},
 {id:'Imbolc',date:[2,1],icon:'✧',theme:'Cleansing and renewal',color:'#d8c9a2',items:['Snowdrop charm','Brigid’s cross','White beeswax candle','Silver feather','Clear quartz','Ember lantern'],upgrade:'Renewal lanterns'},
 {id:'Ostara',date:[3,20],icon:'❀',theme:'New beginnings',color:'#9cbd95',items:['Seed pouch','Painted egg','Moss agate','Primrose charm','Spring hare token','Flower lantern'],upgrade:'Spring lanterns'},
 {id:'Beltane',date:[5,1],icon:'✿',theme:'Creativity and vitality',color:'#dca2a3',items:['Flower crown','Silk ribbon','Rose quartz','Hawthorn token','Dewdrop charm','May lantern'],upgrade:'Blossom lanterns'},
 {id:'Litha',date:[6,21],icon:'☀',theme:'Abundance and energy',color:'#e5b458',items:['Sun wheel','Lavender sprig','Sunstone','Honey charm','Golden moth token','Sun lantern'],upgrade:'Midsummer lanterns'},
 {id:'Lughnasadh',date:[8,1],icon:'♢',theme:'Reaping rewards',color:'#cba36a',items:['Wheat charm','Harvest basket','Citrine','Bread stamp','Golden seed','Harvest lantern'],upgrade:'Harvest lanterns'},
 {id:'Mabon',date:[9,22],icon:'♧',theme:'Balance and gratitude',color:'#b68560',items:['Acorn charm','Orchard token','Amber','Pressed maple leaf','Copper fox token','Autumn lantern'],upgrade:'Orchard lanterns'},
 {id:'Samhain',date:[10,31],icon:'☾',theme:'Reflection and release',color:'#a196b6',items:['Obsidian charm','Antique key','Moonstone','Rosemary bundle','Silver raven token','Twilight lantern'],upgrade:'Twilight lanterns'}
];
export function festivalAt(now=new Date()){
 const md=(now.getMonth()+1)*100+now.getDate();
 return [...festivals.slice(1),festivals[0]].reverse().find(f=>md>=f.date[0]*100+f.date[1])||festivals[0];
}
export function nextFestival(now=new Date()){
 const here=festivalAt(now),i=festivals.indexOf(here),event=festivals[(i+1)%festivals.length];
 const date=new Date(now.getFullYear(),event.date[0]-1,event.date[1]);if(date<=now)date.setFullYear(date.getFullYear()+1);
 return {event,date};
}
export const festivalById=id=>festivals.find(f=>f.id===id)||festivalAt();
export function villageCount(s,cat){
 const count=Object.entries(s.counts||{}).reduce((total,[k,v])=>total+(k.endsWith(':'+cat)&&!k.startsWith('week:')?Math.max(0,Number(v)||0):0),0);
 return cat==='secret'?Math.min(1,Math.max(count,['laundry','dishes','vacuum'].every(k=>villageCount(s,k)>=3)?1:0)):count;
}
export function festivalLedger(s){
 if(!s.festival||typeof s.festival!=='object')s.festival={tokens:0,collections:{}};
 s.festival.tokens=Math.max(0,Number(s.festival.tokens)||0);
 s.festival.collections ||= {};
 return s.festival;
}
export function collection(s,id){return festivalLedger(s).collections[id]||{sessions:0,tasks:0,found:[]}}
export const itemGoals=['Finish 1 credited session','Finish 3 credited sessions','Complete 8 credited tasks','Complete 16 credited tasks','Surprise discovery (guaranteed by 5 credited sessions)','Redeem for 6 festival tokens'];
export function itemProgress(c,i){return i===0?Math.min(1,c.sessions||0):i===1?Math.min(3,c.sessions||0):i===2?Math.min(8,c.tasks||0):i===3?Math.min(16,c.tasks||0):null;}
export function stageFestivalReward(s,result,now=new Date(),rng=Math.random){
 if(!result?.credited)return null;
 const f=festivalAt(now),ledger=festivalLedger(s);
 const c=ledger.collections[f.id] ||= {sessions:0,tasks:0,found:[]};
 c.sessions++;c.tasks+=result.credited; const tokens=2+Math.floor(result.credited/5);ledger.tokens+=tokens;
 const before=c.found.length;
 const found=[];const add=i=>{if(!c.found.includes(i)){c.found.push(i);found.push(f.items[i])}};
 if(c.sessions>=1)add(0);if(c.sessions>=3)add(1);if(c.tasks>=8)add(2);if(c.tasks>=16)add(3);
 if(c.sessions>=5||rng()<.23)add(4);
 return {id:f.id,tokens,found,upgrade:before<6&&c.found.length===6?f.upgrade:null};
}
export function buyFestivalItem(s,id,now=new Date()){
 const f=festivalAt(now);if(f.id!==id)return false;
 const ledger=festivalLedger(s),c=collection(s,id);if(ledger.tokens<6||c.found.includes(5))return false;
 ledger.collections[id]=c;c.found.push(5);ledger.tokens-=6;return true;
}
export function festivalUpgrades(s){return festivals.filter(f=>collection(s,f.id).found.length>=6)}
