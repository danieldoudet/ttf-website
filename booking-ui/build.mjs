import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const here=dirname(fileURLToPath(import.meta.url)), site=resolve(here,'..');
mkdirSync(resolve(site,'dist/assets'),{recursive:true});
const temporary=resolve(here,'.checkout-build.js');
execFileSync('npm',['exec','--yes','--package=esbuild@0.25.12','--','esbuild','entry.tsx','--bundle','--minify','--jsx=automatic','--target=es2020','--alias:@='+resolve(here,'src'),'--alias:next/navigation='+resolve(here,'navigation.ts'),'--define:process.env.NODE_ENV="production"','--define:process.env.NEXT_PUBLIC_BOOKING_API_URL="https://lnyfpuigrwkthjhxetaw.supabase.co/functions/v1/ttf-acuity"','--outfile='+temporary],{cwd:here,stdio:'inherit'});
const js=readFileSync(temporary), css=readFileSync(resolve(here,'theme.css'));
const hash=createHash('sha256').update(js).update(css).digest('hex').slice(0,12);
for(const folder of ['assets','dist/assets']){
 mkdirSync(resolve(site,folder),{recursive:true});
 for(const name of readdirSync(resolve(site,folder)))if(/^booking-checkout-.*\.(js|css)$/.test(name))unlinkSync(resolve(site,folder,name));
 writeFileSync(resolve(site,folder,`booking-checkout-${hash}.js`),js);
 writeFileSync(resolve(site,folder,`booking-checkout-${hash}.css`),css);
}
unlinkSync(temporary);
const html=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="theme-color" content="#42b9fd"><meta name="description" content="Book your Tooth Fairy whitening session, choose your extras and reserve your appointment securely."><meta name="referrer" content="no-referrer"><title>Book your session | The Tooth Fairy</title><link rel="icon" href="/favicon-32.png"><link rel="stylesheet" href="/assets/booking-checkout-${hash}.css"><script type="module" src="/assets/booking-checkout-${hash}.js"></script></head><body style="background:white"><main class="bg-white text-foreground"><div id="ttf-booking-root" class="mx-auto max-w-4xl px-2 py-4 sm:px-4 sm:py-6"><p>Loading booking options…</p></div><noscript><p>Please enable JavaScript to book, or call 020 4542 7461 for help.</p></noscript><footer class="border-t border-border px-5 py-6"><nav aria-label="Legal" class="mx-auto flex max-w-4xl justify-end gap-5 text-sm text-muted-foreground"><a href="https://console.thetoothfairytw.com/privacy">Privacy</a><a href="https://console.thetoothfairytw.com/terms">Terms</a></nav></footer></main></body></html>`;
writeFileSync(resolve(site,'booking-widget.html'),html);
writeFileSync(resolve(site,'dist/booking-widget.html'),html);
console.log('Built public booking checkout '+hash);
