export const sourceNames={mobilede:"mobile.de",autoscout24:"AutoScout24",kleinanzeigen:"Kleinanzeigen"};
export const unique=(a)=>[...new Set(a)];
export const toggle=(a,v)=>a.includes(v)?a.filter(x=>x!==v):[...a,v];
export const fmt=(n)=>n==null?"Nicht bekannt":new Intl.NumberFormat("de-DE").format(n);
export const eur=n=>n==null?"Nicht bekannt":fmt(Math.round(n))+" €";
export const initialFilters={makes:[],models:[],minPowerPs:0,minRegistrationYear:0,maxPriceEur:0,maxMileageKm:0,bodyTypes:[],fuels:[],excludedColors:[],includedColors:[],includeUnknownColor:true,cylinders:[],sellerTypes:[],sources:[]};
export function resolveFilters(main,branch,temp={}){return {...initialFilters,...main,...(branch?.overrides||{}),...temp};}
export function changes(base,next){return Object.fromEntries(Object.entries(next).filter(([k,v])=>JSON.stringify(v)!==JSON.stringify(base[k])));}
const listMatch=(a,v)=>!a?.length||a.includes(v);
export function buildMarket(data,updated){
 const real=data.kind==="real_snapshot";
 const events=real||updated?data.marketEvents:[];
 const newIds=new Set(data.marketEvents.filter(e=>e.kind==="listing_added").map(e=>e.listingId));
 const priceEvents=new Map(data.marketEvents.filter(e=>e.kind==="price_reduced").map(e=>[e.listingId,e]));
 const listings=data.listings.filter(l=>l.status==="active"&&(real||updated||!newIds.has(l.id))).map(l=>({...l,priceEur:!real&&!updated&&priceEvents.has(l.id)?priceEvents.get(l.id).previousPriceEur:l.priceEur,priceHistory:real||updated?l.priceHistory:l.priceHistory.filter(p=>p.at<="2026-11-23T23:59:59+01:00")}));
 const byVehicle=new Map();for(const l of listings){if(!byVehicle.has(l.vehicleId))byVehicle.set(l.vehicleId,[]);byVehicle.get(l.vehicleId).push(l)}
 return data.vehicles.filter(v=>byVehicle.has(v.id)).map(v=>{const offers=byVehicle.get(v.id).sort((a,b)=>a.priceEur-b.priceEur);return {...v,offers,priceEur:offers[0].priceEur,isNew:events.some(e=>e.vehicleId===v.id&&e.kind==="listing_added"),reduction:Math.max(0,...events.filter(e=>e.vehicleId===v.id&&e.kind==="price_reduced").map(e=>e.previousPriceEur-e.priceEur))}});
}
export function matchingOffers(v,f){return v.offers.filter(l=>(!f.maxPriceEur||l.priceEur<=f.maxPriceEur)&&listMatch(f.sources,l.source)&&listMatch(f.sellerTypes,l.sellerType))}
export function matches(v,f){
 return listMatch(f.makes,v.make)&&listMatch(f.models,v.make+" "+v.model)&&(!f.minPowerPs||(v.powerPs!=null&&v.powerPs>=f.minPowerPs))&&(!f.minRegistrationYear||(v.registrationYear!=null&&v.registrationYear>=f.minRegistrationYear))&&(!f.maxMileageKm||(v.mileageKm!=null&&v.mileageKm<=f.maxMileageKm))&&listMatch(f.bodyTypes,v.bodyType)&&listMatch(f.fuels,v.fuel)&&listMatch(f.cylinders,v.cylinders)&&(v.color==null?f.includeUnknownColor:!f.excludedColors?.includes(v.color)&&listMatch(f.includedColors,v.color))&&matchingOffers(v,f).length>0;
}
export function results(market,f,hidden=[]){return market.filter(v=>!hidden.includes(v.id)&&matches(v,f)).map(v=>{const offers=matchingOffers(v,f);return {...v,priceEur:offers[0].priceEur,matchingOffers:offers}});}
export function fuelCost(v,assumptions){const l=v.specs?.consumptionL100km;const p=v.fuel==="Diesel"?assumptions.dieselEurPerL:assumptions.petrolEurPerL;return l==null||p==null||assumptions.annualMileageKm==null?null:l/100*assumptions.annualMileageKm*p;}
export const dimensions=[{key:"performance",name:"Leistung",value:(v,a)=>v.powerPs,high:true},{key:"purchase",name:"Kaufpreis",value:(v,a)=>v.priceEur,high:false},{key:"cost",name:"Kraftstoffkosten",value:fuelCost,high:false},{key:"environment",name:"CO₂",value:(v,a)=>v.specs?.co2Gkm,high:false},{key:"mileage",name:"Laufleistung",value:(v,a)=>v.mileageKm,high:false}];
export function rank(vehicles,weights,assumptions){return vehicles.map(v=>{
 let sum=0,total=0;for(const d of dimensions){const w=weights[d.key]||0;if(!w)continue;const val=d.value(v,assumptions);const vals=vehicles.map(x=>d.value(x,assumptions)).filter(x=>Number.isFinite(x));if(!Number.isFinite(val)||!vals.length)continue;const lo=Math.min(...vals),hi=Math.max(...vals);const norm=hi===lo?1:(d.high?(val-lo)/(hi-lo):(hi-val)/(hi-lo));sum+=norm*w;total+=w;}
 return {vehicle:v,score:total?Math.round(100*sum/total):null,coverage:total};
 }).sort((a,b)=>(b.score??-1)-(a.score??-1));}
