import type { BookingService } from "./types";
export function bookingExtras(services:readonly BookingService[],base?:BookingService){
 return services.filter(s=>s.kind==="add_on"&&!(["PP","DPP"].includes(base?.code??"")&&s.code==="BAG")&&(s.code!=="CLEAN2"||base?.attendees===2)&&(!["PP","DPP","FM"].includes(base?.code??"")||!["CLEAN","CLEAN2","GEL"].includes(s.code)));
}
export function selectBookingExtra(selected:readonly string[],id:string,checked:boolean,services:readonly BookingService[]){
 if(!checked)return selected.filter(x=>x!==id);
 const item=services.find(s=>s.id===id);
 const next=["CLEAN","CLEAN2"].includes(item?.code??"")?selected.filter(x=>!["CLEAN","CLEAN2"].includes(services.find(s=>s.id===x)?.code??"")):[...selected];
 return [...next,id];
}

