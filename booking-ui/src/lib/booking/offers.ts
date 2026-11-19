import type { BookingService } from "./types";
export const primaryOfferCodes = ["PP", "W90", "W60"] as const;
export function primaryOffers(services: readonly BookingService[], plusOne = false) {
  const codes = plusOne ? ["DPP", "D90", "D60"] : primaryOfferCodes;
  return codes.flatMap(code => services.filter(s => s.code === code));
}
export function returningOffers(services: readonly BookingService[], primaryCode: string) {
  const codes = primaryCode === "W90" ? ["T90", "FM"] : primaryCode === "W60" ? ["FM"] : [];
  return codes.flatMap(code => services.filter(s => s.code === code));
}
export function companionCode(current: string, plusOne: boolean) {
  if (!current || current === "CONSULT") return "";
  return plusOne ? (["PP","DPP"].includes(current) ? "DPP" : ["W60","D60"].includes(current) ? "D60" : "D90") : current === "DPP" ? "PP" : current === "D60" ? "W60" : current === "D90" ? "W90" : current;
}
export const offerPresentation: Record<string, {title: string; description: string; fullDescription: string; image: string}> = {
  PP: {"title": "Platinum Package", "description": "90-minute whitening, cleaning, anti-sensitivity gel and an aftercare kit.", "fullDescription": "Our Platinum Package is our most effective option, offering you a full teeth cleaning, anti-sensitivity gel and a maintenance aftercare kit for only £300. This involves a deep cleaning of the teeth prior to your session, removing any tartar build-up which may otherwise hinder your whitening results - ensuring the best possible outcome, and a truly improved smile.\n\nYour treatment will be performed by independent, GDC registered professionals, working with our brand to safely deliver you a whiter smile.", "image": "offer-platinum-original.jpeg"},
  W90: {"title": "90-minute whitening", "description": "For deeper, more persistent staining.", "fullDescription": "Our 90-minute whitening session is ideal for more stubborn or long-standing stains, delivering deeper, more noticeable results than our 60-minute option. It can lift your teeth several shades, effectively targeting discoloration from coffee, wine, and similar sources. \n\nYour treatment includes a 15-minute preparation period for barrier & gel application, carried out by independent, GDC registered professionals to ensure safe, high-quality care.", "image": "offer-90-minute-original.jpeg"},
  W60: {"title": "60-minute whitening", "description": "A brighter smile for mild to moderate staining.", "fullDescription": "Our 60m session is best for milder stains. It can take you up to seven shades whiter, and is capable of dealing with stains caused by coffee, wine, etc - so long as they're extrinsic. Stains which have been around for a while tend to become more stubborn, and may need multiple 60m's or a 90m session in order to target effectively.\n\nIncludes a 15-minute preparation barrier & gel application", "image": "offer-60-minute.jpg"},
  DPP: {title:"Double Platinum Package",description:"Two complete Platinum Packages, with an aftercare kit each.",fullDescription:"Book our Platinum Package with a friend for £500 together, saving £100. Each guest receives whitening, a full teeth cleaning, anti-sensitivity gel and a maintenance aftercare kit. Your treatments are performed by independent, GDC registered professionals working with The Tooth Fairy.",image:"offer-platinum-original.jpeg"},
  D90: {"title": "90 minutes for two", "description": "Your 90-minute whitening sessions, booked together.", "fullDescription": "Get up to 10 shades whiter together.\n\nSave £100 when you book our 90m session with a friend. Our most popular standalone option, designed for tackling heavier staining and delivering strong, visible results in a single session - ideal for those who've recently had a cleaning done, and just need whiter teeth.", "image": "offer-90-minute-original.jpeg"},
  D60: {"title": "60 minutes for two", "description": "Your 60-minute whitening sessions, booked together.", "fullDescription": "Get up to 10 shades whiter together.\n\nSave £100 when you book our 60m session with a friend. Ideal for mild to moderate staining, this session delivers visible results in less time – perfect for those looking for a quick refresh or a brighter smile without committing to a longer session.", "image": "offer-60-minute.jpg"},
};
