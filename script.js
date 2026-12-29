const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");

if (toggle && nav) {
  const setMenuOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!open);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setMenuOpen(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenuOpen(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) setMenuOpen(false);
  });
}

const header = document.querySelector(".site-header:not(.inner-header)");
if (header) {
  const setHeader = () => header.classList.toggle("is-solid", window.scrollY > 30);
  setHeader();
  window.addEventListener("scroll", setHeader, { passive: true });
}

document.querySelectorAll("[data-year]").forEach((item) => {
  item.textContent = String(new Date().getFullYear());
});

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// Preserve an explicit TikTok campaign tag; untagged website visits stay website enquiries.
const enquiryParams = new URLSearchParams(window.location.search);
const enquirySource = [enquiryParams.get("source"), enquiryParams.get("utm_source")]
  .some((source) => source?.toLowerCase() === "tiktok") ? "tiktok" : "website";
document.querySelectorAll("[data-enquiry-link]").forEach((link) => {
  const destination = new URL(link.href);
  destination.searchParams.set("source", enquirySource);
  link.href = destination.href;
});

 // Only carry a shared campaign label through same-origin navigation. Never store click IDs or cookies.
const adCampaignParams = new URLSearchParams(location.search);
const adCampaign = adCampaignParams.get("utm_campaign");
if(adCampaignParams.get("utm_source")==="google" && adCampaignParams.get("utm_medium")==="cpc" && /^ttf-search-20[0-9]{2}-(0[1-9]|1[0-2])$/.test(adCampaign??"")){
  document.querySelectorAll("a[href]").forEach(link=>{
    const href=link.getAttribute("href");
    if(!href||href.startsWith("#"))return;
    const destination=new URL(link.href,location.href);
    if(destination.origin!==location.origin||!/^\/(?:index(?:\.html)?|book(?:ing)?(?:\.html)?|faq(?:\.html)?|reviews(?:\.html)?|policies(?:\.html)?)?\/?$/.test(destination.pathname))return;
    destination.searchParams.set("utm_source","google");
    destination.searchParams.set("utm_medium","cpc");
    destination.searchParams.set("utm_campaign",adCampaign);
    link.href=destination.href;
  });
}
