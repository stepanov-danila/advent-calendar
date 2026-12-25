export const DAYS=24;
export function dateKey(date, timeZone) {
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date).map(({type,value})=>[type,value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}
export function daysBetween(a,b){return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000);}
export function dayDate(start,day){return new Date(Date.parse(start+'T00:00:00Z')+(day-1)*86400000).toISOString().slice(0,10);}
export function availableDays(start,today){return Math.max(0,Math.min(DAYS,daysBetween(start,today)+1));}
export function dayStatus(day,available,opened){return day>available?'locked':opened.has(day)?'opened':'available';}
export function readProgress(storage,key){
 try {const value=JSON.parse(storage.getItem(key)??'[]');return new Set(Array.isArray(value)?value.filter(x=>Number.isInteger(x)&&x>=1&&x<=DAYS):[]);}catch{return new Set();}
}
