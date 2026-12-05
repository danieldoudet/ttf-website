"use client";
/* eslint-disable @next/next/no-img-element -- reuse the original website photographs. */
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, Check, CheckCircle2, ShieldCheck } from "lucide-react";
import { BookingIntake } from "./intake";
import { bookingExtras, selectBookingExtra } from "@/lib/booking/options";
import { primaryOffers, returningOffers, offerPresentation, companionCode } from "@/lib/booking/offers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatGBP } from "@/lib/domain/money";
import { addDaysToLondonDate, formatDay, formatTime, londonDate } from "@/lib/domain/time";
import type { BookingCatalog } from "@/lib/booking/types";
import { cn } from "@/lib/utils";

export async function publicBooking<T>(body: Record<string, unknown>, signal?: AbortSignal): Promise<T> {
  const r = await fetch(process.env.NEXT_PUBLIC_BOOKING_API_URL || "/api/booking", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body), cache:"no-store", signal});
  const v = await r.json();
  if (!r.ok || v.error) throw new Error(v.error ?? "Please try again.");
  return v as T;
}
export function openCheckout(url: string) {
  if (!/^https:\/\/checkout\.stripe\.com\//.test(url)) throw new Error("Please contact us to check the payment link.");
  let parentOrigin = "";
  try { parentOrigin = new URL(document.referrer).origin; } catch {}
  if (window.parent !== window && ["https://thetoothfairytw.com","https://www.thetoothfairytw.com"].includes(parentOrigin)) window.parent.postMessage({type:"ttf.booking.checkout",url},parentOrigin);
  else window.location.assign(url);
}
type Match = "idle" | "checking" | "matched" | "unmatched" | "error";
export function CustomerBooking() {
  const router = useRouter();
  const [catalog,setCatalog] = useState<BookingCatalog|null>(null), [error,setError] = useState(""), [pending,start] = useTransition();
  const [primaryCode,setPrimaryCode] = useState(""), [serviceId,setService] = useState(""), [addons,setAddons] = useState<string[]>([]);
  const [day,setDay] = useState(()=>addDaysToLondonDate(londonDate(new Date()),1)), [times,setTimes] = useState<string[]>([]), [time,setTime] = useState(""), [loadingTimes,setLoadingTimes] = useState(false);
  const [quote,setQuote] = useState<{total:number;deposit:number;duration:number;originalTotal?:number;discount?:number;discountCode?:string}|null>(null), [stage,setStage] = useState<"details"|"verify">("details");
  const [discountInput,setDiscountInput] = useState(""), [appliedDiscountCode,setAppliedDiscountCode] = useState("");
  const [session,setSession] = useState<{id:string;token:string}|null>(null), [code,setCode] = useState("");
  const [returning,setReturning] = useState(false), [match,setMatch] = useState<Match>("idle"), [name,setName] = useState(""), [email,setEmail] = useState("");
  const [plusOne,setPlusOne] = useState(false);
  const treatment = catalog?.services.find(s=>s.id===serviceId);
  const memberTreatment = treatment?.code === "T90" || treatment?.code === "FM";
  function clearSlot() { setTimes([]); setTime(""); setQuote(null); setError(""); }
  function chooseService(id: string) {
    if (id===serviceId) return;
    clearSlot(); setAddons([]); setService(id);
  }
  function choosePrimary(codeValue: string) {
    const actual = returning && match==="matched" && codeValue==="W90" ? "T90" : codeValue;
    const service = catalog?.services.find(s=>s.code===actual);
    if (!service) return;
    setPrimaryCode(codeValue); chooseService(service.id);
  }
  function changeCompanion(checked: boolean) {
    setPlusOne(checked); setReturning(false); setMatch("idle");
    clearSlot(); setAddons([]);
    const next = companionCode(primaryCode,checked);
    setPrimaryCode(next); setService(catalog?.services.find(s=>s.code===next)?.id??"");
  }
  function invalidateMatch() {
    setMatch("idle");
    if (memberTreatment) {
      const standard = catalog?.services.find(s=>s.code===primaryCode);
      if (standard) chooseService(standard.id);
    }
  }
  useEffect(()=>{
    const controller = new AbortController();
    void publicBooking<BookingCatalog>({action:"booking.public.catalog"},controller.signal).then(setCatalog).catch(e=>{if(!controller.signal.aborted)setError(e.message);});
    return ()=>controller.abort();
  },[]);
  useEffect(()=>{
    if (!serviceId || !catalog?.enabled) return;
    const controller = new AbortController();
    const task = setTimeout(()=>{
      setLoadingTimes(true);
      void publicBooking<{times:string[];quote:{total:number;deposit:number;duration:number;originalTotal?:number;discount?:number;discountCode?:string}}>({action:"booking.public.slots",serviceId,addonIds:addons,date:day,discountCode:appliedDiscountCode||undefined},controller.signal)
        .then(r=>{setTimes(r.times);setQuote(r.quote);})
        .catch(e=>{if(!controller.signal.aborted){setError(e.message);if(appliedDiscountCode)setAppliedDiscountCode("");}})
        .finally(()=>{if(!controller.signal.aborted)setLoadingTimes(false);});
    },0);
    return ()=>{clearTimeout(task);controller.abort();};
  },[serviceId,addons,day,catalog?.enabled,appliedDiscountCode]);
  useEffect(()=>{
    if (plusOne || !returning || name.trim().split(/\s+/).length<2) return;
    const controller = new AbortController();
    const timer = setTimeout(()=>{
      setMatch("checking");
      void publicBooking<{eligible:boolean}>({action:"booking.public.returning",name},controller.signal).then(r=>{
        if (controller.signal.aborted) return;
        setMatch(r.eligible?"matched":"unmatched");
        if (r.eligible && primaryCode==="W90") {
          const topup = catalog?.services.find(s=>s.code==="T90");
          if(topup){setService(topup.id);setAddons([]);setTimes([]);setTime("");setQuote(null);}
        }
      }).catch(()=>{if(!controller.signal.aborted)setMatch("error");});
    },500);
    return ()=>{clearTimeout(timer);controller.abort();};
  },[returning,name,primaryCode,catalog,plusOne]);
  useEffect(()=>{
    if(window.parent===window)return;
    let origin="";try{origin=new URL(document.referrer).origin;}catch{}
    if(!["https://thetoothfairytw.com","https://www.thetoothfairytw.com"].includes(origin))return;
    const observer=new ResizeObserver(()=>window.parent.postMessage({type:"ttf.booking.height",height:Math.ceil(document.body.getBoundingClientRect().height)},origin));
    observer.observe(document.body);return()=>observer.disconnect();
  },[]);
  const nameField = <Field label="Full name" name="name" autoComplete="name" maxLength={120} value={name} onChange={e=>{setName(e.target.value);invalidateMatch();}}/>;
  const emailField = <Field label="Email address" name="email" type="email" autoComplete="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/>;
  const identityFields = <>{nameField}{emailField}</>;
  return <div className="space-y-8">
    <div><p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-brand-ink">A brighter smile starts here</p><h2 className="text-3xl font-medium tracking-tight sm:text-4xl">Choose your session.</h2><p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">Your treatment, your time. Choose your session and appointment time; any available discount will be shown before you confirm.</p></div>
    {error?<p role="alert" className="rounded-xl border border-danger/20 bg-danger-soft p-4 text-sm text-danger">{error}</p>:null}
    {!catalog?<p className="py-8 text-center text-sm text-muted-foreground">Loading booking options…</p>:!catalog.enabled?<div className="rounded-2xl border border-border bg-card p-7"><h2 className="text-xl font-medium">Booking is temporarily unavailable</h2><p className="my-4 text-sm text-muted-foreground">Please contact us and we’ll help arrange your appointment.</p><Button asChild><a href="tel:+442045427461">Call The Tooth Fairy</a></Button></div>:stage==="verify"?<form className="mx-auto max-w-md space-y-5 rounded-2xl border border-border bg-card p-6" onSubmit={e=>{e.preventDefault();setError("");start(async()=>{try{const r=await publicBooking<{checkoutUrl?:string;confirmed?:boolean}>({action:"booking.public.verify",...session,code});if(r.checkoutUrl)openCheckout(r.checkoutUrl);else if(r.confirmed)router.push("/manage#"+session!.id+":"+session!.token);}catch(e){setError(e instanceof Error?e.message:"Please try again.");}});}}><ShieldCheck className="size-8 text-brand-accent"/><h2 className="text-xl font-medium">Check your email</h2><p className="text-sm text-muted-foreground">{quote?.discount?"Enter the six-digit code we sent you to confirm your appointment. No deposit is required.":"Enter the six-digit code we sent you, then continue to secure payment."}</p><label className="block space-y-2 text-sm font-medium">Booking code<Input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e=>setCode(e.target.value)} required className="text-center text-2xl tracking-[0.3em]"/></label><Button className="w-full" disabled={pending}>{pending?"Checking…":quote?.deposit?"Continue to secure deposit":"Confirm appointment"}</Button><Button type="button" variant="ghost" className="w-full" onClick={()=>{setStage("details");setSession(null);}}>Choose another appointment</Button></form>:<form className="space-y-8" onSubmit={e=>{
      e.preventDefault();setError("");const form=new FormData(e.currentTarget);
      start(async()=>{try{const s=await publicBooking<{id:string;token:string}>({action:"booking.public.begin",serviceId,addonIds:addons,date:day,time,name,email,phone:form.get("phone"),guestName:form.get("guestName")||undefined,acceptedTerms:form.get("terms")==="on",leadSource:form.get("leadSource"),marketingOptIn:form.get("marketing")==="on",suitabilityAccepted:form.get("suitability")==="on",discountCode:quote?.discountCode||undefined});setSession(s);setStage("verify");window.scrollTo({top:0,behavior:"smooth"});}catch(e){setError(e instanceof Error?e.message:"Please try again.");}});
    }}>
      <section className="rounded-2xl border border-brand-sky/25 bg-brand-tint p-5 sm:p-6"><label className="flex cursor-pointer items-center justify-between gap-4"><span><span className="block font-semibold">Are you coming with a plus one?</span><span className="mt-1 block text-sm text-muted-foreground">Save £100 together when you book with a friend.</span></span><input type="checkbox" checked={plusOne} onChange={e=>changeCompanion(e.target.checked)} className="size-5 shrink-0 accent-sky-600"/></label>{plusOne?<p className="mt-3 text-sm text-brand-ink">Prices below cover both guests. Choose your double session; we’ll reserve space for two.</p>:null}</section>
      <section aria-label="Choose your treatment"><div className={cn("grid gap-4","md:grid-cols-3")}>{primaryOffers(catalog.services,plusOne).map(s=>{
        const p=offerPresentation[s.code], selected=primaryCode===s.code;
        const standard=catalog.services.find(t=>t.code===(s.code==="DPP"?"PP":s.code==="D60"?"W60":"W90"));
        const saving=s.attendees===2&&standard?standard.price*2-s.price:0;
        return <article key={s.id} className={cn("flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition",selected?"border-brand-ink ring-2 ring-brand-sky/40":"border-border hover:border-brand-sky hover:shadow-md")}>
          <button type="button" aria-pressed={selected} onClick={()=>choosePrimary(s.code)} className="group flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky">
            <div style={{aspectRatio:"4 / 5",width:"100%",background:"white",overflow:"hidden"}}><img src={"https://thetoothfairytw.com/assets/"+p.image} alt={p.title+" before and after treatment results"} width={1080} height={1350} style={{width:"100%",height:"100%",objectFit:"contain",display:"block"}}/></div>
            <div className="flex w-full flex-1 flex-col p-5">{s.code==="PP"||saving>0?<span className="mb-3 text-xs font-semibold text-brand-ink">{s.code==="PP"?"The complete package":`Save ${formatGBP(saving)} together`}</span>:null}<h3 className="text-lg font-semibold tracking-tight">{p.title}</h3><p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{p.description}</p><div className="mt-5 flex items-end justify-between gap-2"><div><strong className="block text-2xl font-semibold tracking-tight text-brand-navy">{formatGBP(s.price)}</strong><span className="text-xs text-muted-foreground">{s.attendees===2?`${formatGBP(s.price/2)} per person · total for two`:"per person"}</span></div></div><span className={cn("mt-4 flex min-h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium",selected?"bg-brand-ink text-white":"bg-brand-tint text-brand-ink")}>{selected?"Selected":"Choose session"}{selected?<Check className="size-4"/>:<ArrowRight className="size-4"/>}</span></div>
          </button>
          <details className="border-t border-border px-5 py-4"><summary className="cursor-pointer text-sm font-medium text-brand-ink">Read full treatment details</summary><p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{p.fullDescription}</p></details>
        </article>;
      })}</div>{!plusOne&&catalog.services.some(s=>s.code==="CONSULT")?<p className="mt-4 text-center text-sm text-muted-foreground">Not sure which treatment to choose? <button type="button" className="min-h-9 font-medium text-brand-ink underline underline-offset-4" onClick={()=>choosePrimary("CONSULT")}>Book a free consultation</button></p>:null}</section>
      {serviceId?<>
        {primaryCode!=="CONSULT"&&!plusOne?<section className="rounded-2xl border border-brand-sky/25 bg-white p-5 sm:p-6"><label className="flex cursor-pointer items-center justify-between gap-4"><span><span className="block font-medium">Been to The Tooth Fairy before?</span><span className="mt-1 block text-sm text-muted-foreground">Find your returning-client options.</span></span><input type="checkbox" checked={returning} onChange={e=>{setReturning(e.target.checked);invalidateMatch();}} className="size-5 shrink-0 accent-sky-600"/></label>
          {returning?<div className="mt-5 border-t border-border pt-5"><p className="mb-4 text-sm leading-relaxed text-muted-foreground">Enter your first and last name as used on your previous visit. We’ll check automatically.</p><div className="max-w-md">{nameField}</div><p aria-live="polite" className="mt-4 text-sm text-brand-ink">{match==="checking"?"Checking your previous visit…":match==="matched"?primaryCode==="W90"?"Welcome back. Your returning-client 90-minute price is £150. Full Maintenance is also available.":primaryCode==="W60"?"Welcome back. You can choose Full Maintenance for your next visit.":"Welcome back. Your Platinum Package includes cleaning and gel.":match==="unmatched"?"We couldn’t match a previous whitening visit with this name. Check the spelling and the full name used for that visit, or continue with your standard session.":match==="error"?"We couldn’t check your previous visit just now. You can continue at the standard price or contact us for help.":"Enter your full name to see your returning-client options."}</p>
            {match==="matched"?<div className="mt-4 grid gap-3 sm:grid-cols-2">{returningOffers(catalog.services,primaryCode).map(s=><button type="button" key={s.id} aria-pressed={s.id===serviceId} onClick={()=>chooseService(s.id)} className={cn("rounded-xl border p-4 text-left",s.id===serviceId?"border-brand-ink bg-brand-tint":"border-border bg-card hover:border-brand-sky")}><span className="block text-sm font-semibold">{s.code==="T90"?"90-minute returning-client session":"Full Maintenance"}</span><span className="mt-2 block text-xs leading-relaxed text-muted-foreground">{s.code==="T90"?"90-minute whitening at your returning-client price.":"60-minute whitening, teeth cleaning and desensitising gel."}</span><strong className="mt-3 flex items-center justify-between text-brand-navy">{formatGBP(s.price)}{s.id===serviceId?<Check className="size-4"/>:null}</strong></button>)}</div>:null}
          </div>:null}
        </section>:primaryCode==="CONSULT"?<div className="rounded-xl bg-brand-tint p-5"><h2 className="font-medium">Free consultation selected</h2><p className="mt-1 text-sm text-muted-foreground">A 15-minute visit to discuss your options. No deposit is required.</p></div>:<p className="rounded-xl bg-brand-tint p-5 text-sm text-brand-ink">Your double-booking discount is included. We’ll ask for your guest’s name with your contact details.</p>}
        {bookingExtras(catalog.services,treatment).length>0&&primaryCode!=="CONSULT"?<section><h2 className="mb-3 text-lg font-medium">Make it yours</h2><div className="grid gap-3 sm:grid-cols-2">{bookingExtras(catalog.services,treatment).map(s=><label key={s.id} className="flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3"><span className="flex items-center gap-3 text-sm"><input type="checkbox" checked={addons.includes(s.id)} onChange={e=>{clearSlot();setAddons(selectBookingExtra(addons,s.id,e.target.checked,catalog.services));}}/>{treatment?.attendees===2&&s.code!=="CLEAN2"?s.name+" — one guest":s.name}</span><strong className="shrink-0 text-sm">{formatGBP(s.price)}</strong></label>)}</div>{["PP","FM"].includes(treatment?.code??"")?<p className="mt-3 text-xs text-muted-foreground">Cleaning and desensitising gel are already included.</p>:null}</section>:null}
        {["PP","DPP"].includes(treatment?.code??"")?<div className="rounded-xl bg-brand-tint p-5"><h3 className="font-semibold">{treatment?.code==="DPP"?"Two complete Platinum Packages":"Everything in your Platinum Package"}</h3><p className="mt-2 text-sm leading-relaxed text-brand-ink">{treatment?.code==="DPP"?"Each guest receives whitening, teeth cleaning, anti-sensitivity gel and a maintenance aftercare kit. Everything is included in your £500 total.":"Whitening, teeth cleaning, anti-sensitivity gel and a maintenance aftercare kit are included in your £300 total."}</p></div>:null}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6"><h2 className="mb-5 flex items-center gap-2 text-lg font-medium"><CalendarDays className="size-5 text-brand-ink"/>Choose your date and time</h2><label className="block max-w-xs space-y-2 text-sm">Appointment date<Input type="date" value={day} min={londonDate(new Date())} max={addDaysToLondonDate(londonDate(new Date()),catalog.maximumDays)} onChange={e=>{if(e.target.value){clearSlot();setDay(e.target.value);}}} required/></label><div className="mt-4 flex flex-wrap gap-2" aria-label="Quick date selection">{Array.from({length:7},(_,i)=>addDaysToLondonDate(londonDate(new Date()),i+1)).map(d=><Button key={d} type="button" size="sm" variant={day===d?"default":"outline"} aria-pressed={day===d} onClick={()=>{clearSlot();setDay(d);}}>{new Intl.DateTimeFormat("en-GB",{weekday:"short",day:"numeric",month:"short",timeZone:"Europe/London"}).format(new Date(d+"T12:00:00Z"))}</Button>)}</div><p className="my-4 text-xs text-muted-foreground">All appointment times are shown in London time.</p><div className="grid grid-cols-3 gap-2 sm:grid-cols-5">{times.map(t=><Button key={t} type="button" aria-pressed={time===formatTime(t)} variant={time===formatTime(t)?"default":"outline"} onClick={()=>setTime(formatTime(t))}>{formatTime(t)}</Button>)}</div>{!times.length?<p aria-live="polite" className="mt-4 rounded-xl bg-muted p-4 text-sm text-muted-foreground">{loadingTimes?"Finding available times…":"No times are available for this date. Please try another day."}</p>:null}</section>
        {time?<section><h2 className="mb-4 text-lg font-medium">Your details</h2><div className="grid gap-4 sm:grid-cols-2">{!returning||plusOne||primaryCode==="CONSULT"?identityFields:emailField}<Field label="Phone number" name="phone" type="tel" autoComplete="tel" maxLength={30}/>{treatment?.attendees===2?<Field label="Second guest’s full name" name="guestName" maxLength={120}/>:null}</div><div className="mt-5"><BookingIntake/></div><label className="mt-5 flex items-start gap-3 text-sm leading-relaxed"><input className="mt-1" type="checkbox" name="terms" required/><span>I accept the <a href="https://thetoothfairytw.com/policies" target="_blank" rel="noopener noreferrer" className="text-brand-ink underline">booking policies</a> and <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-brand-ink underline">privacy notice</a>. Changes online are available until {catalog.changeNoticeHours} hours before the appointment.</span></label></section>:null}
        {quote?<div className="rounded-2xl border border-brand-sky/35 bg-brand-tint p-5 sm:p-6"><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-ink">Your booking · {treatment?.attendees===2?"2 guests":"1 guest"}</p><h2 className="font-medium">{treatment?.code==="T90"?"90-minute returning-client session":treatment?.name}</h2><p className="mb-5 mt-2 text-sm text-muted-foreground">{formatDay(day+"T12:00:00Z")}{time?" at "+time:""}</p><div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]"><Input aria-label="Discount code" placeholder="Enter discount code" value={discountInput} onChange={e=>setDiscountInput(e.target.value.toUpperCase())} maxLength={32}/>{quote.discountCode?<Button type="button" variant="outline" disabled={loadingTimes} onClick={()=>{setAppliedDiscountCode("");setDiscountInput("");setError("");}}>Remove code</Button>:<Button type="button" variant="outline" disabled={loadingTimes||!discountInput.trim()} onClick={()=>{setError("");setAppliedDiscountCode(discountInput.trim().toUpperCase());}}>Apply code</Button>}</div>{quote.discountCode?<p className="mt-2 text-sm font-medium text-brand-ink" aria-live="polite">{quote.discountCode} applied — you save {formatGBP(quote.discount??0)}.</p>:null}{quote.discount? <><div className="mt-4 flex justify-between text-sm text-muted-foreground"><span>Original total</span><span>{formatGBP(quote.originalTotal??quote.total+quote.discount)}</span></div><div className="mt-2 flex justify-between text-sm text-brand-ink"><span>{quote.discountCode} discount</span><strong>−{formatGBP(quote.discount)}</strong></div><div className="mt-3 flex justify-between text-lg"><span>Discounted total</span><strong>{formatGBP(quote.total)}</strong></div></>:<div className="mt-4 flex justify-between text-sm"><span>Booking total</span><strong>{formatGBP(quote.total)}</strong></div>}<div className="mt-3 flex justify-between text-lg"><span>Due now</span><strong>{formatGBP(quote.deposit)}</strong></div><div className="mt-2 flex justify-between text-sm text-muted-foreground"><span>Balance after treatment</span><span>{formatGBP(quote.total-quote.deposit)}</span></div>{quote.discountCode?<p className="mt-3 text-center text-xs text-muted-foreground">No deposit is required to book with this offer.</p>:null}<Button className="mt-5 w-full" disabled={!time||pending||(memberTreatment&&match!=="matched")}>{pending?"Sending your code…":"Continue to email verification"}<ArrowRight className="size-4"/></Button><p className="mt-3 flex items-center justify-center gap-2 text-xs text-muted-foreground"><CheckCircle2 className="size-3.5"/>{quote.discountCode?"No deposit required · Confirmation by email":"Secure Stripe payment · Confirmation by email"}</p></div>:null}
      </>:null}
    </form>}
  </div>;
}
function Field({label,...props}:{label:string}&React.InputHTMLAttributes<HTMLInputElement>) {return <label className="block space-y-2 text-sm font-medium">{label}<Input {...props} required/></label>;}
