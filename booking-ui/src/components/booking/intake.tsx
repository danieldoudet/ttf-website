import { Input } from "@/components/ui/input";
export function BookingIntake({staff=false}:{staff?:boolean}) {
 return <div className="space-y-4">
  <label className="block space-y-2 text-sm">How did {staff?"the client":"you"} hear about us?
   <select name="leadSource" required defaultValue="" className="h-11 w-full rounded-lg border border-input bg-background px-3">
    <option value="" disabled>Choose an option</option><option value="instagram">Instagram</option><option value="tiktok">TikTok</option><option value="referral">Referral</option><option value="returning">Returning client</option><option value="website">Website / search</option><option value="other">Other</option>
   </select>
  </label>
  <label className="flex items-start gap-3 text-sm leading-relaxed"><Input type="checkbox" name="suitability" className="mt-1 size-4 shrink-0" required/>
   <span>{staff?"The client confirms":"I confirm"} that {staff?"they and any second guest are":"I and any second guest are"} aged 18 or over and not pregnant or breastfeeding. Relevant oral-health information will be discussed with the practitioner, who confirms treatment suitability.</span>
  </label>
  <label className="flex items-start gap-3 text-sm leading-relaxed"><Input type="checkbox" name="marketing" className="mt-1 size-4 shrink-0"/>
   <span>{staff?"The client has separately opted in to":"Email me about"} discounts, free sessions and modelling opportunities. Optional; booking emails are sent separately.</span>
  </label>
 </div>;
}

