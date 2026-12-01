import { formatPhone } from "@/lib/branches";
import { whatsAppLink } from "@/lib/format";
import { SHOWROOM_PHONE, WHATSAPP_NUMBER } from "@/lib/site-contact";

/**
 * The page the service worker (public/sw.js) shows when a page is requested
 * with no connection and no saved copy of it. It is cached when the worker
 * installs, so it must stand alone: inline styles, no scripts from the build,
 * and the phone and WhatsApp numbers baked in (a call still works offline).
 */
export function GET() {
  const phone = formatPhone(SHOWROOM_PHONE);
  const whatsapp = whatsAppLink(
    WHATSAPP_NUMBER,
    "Hello Floor Nigeria, I would like a flooring quote.",
  );

  const html = `<!doctype html>
<html lang="en-NG">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#121211">
<title>You're offline — Floors NG</title>
<style>
  *{box-sizing:border-box;margin:0}
  html{-webkit-text-size-adjust:100%}
  body{min-height:100svh;display:grid;place-items:center;padding:2rem 1.25rem calc(2rem + env(safe-area-inset-bottom));
    background:#FBFAF8;color:#1c1c1a;font:16px/1.6 "Nunito Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
    -webkit-font-smoothing:antialiased}
  main{width:100%;max-width:24rem;text-align:center}
  img{width:64px;height:64px;border-radius:14px}
  .eyebrow{margin-top:1.5rem;font:600 .6875rem/1 Montserrat,ui-sans-serif,system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#BC9F38}
  h1{margin-top:.75rem;font:600 clamp(1.75rem,1.4rem + 1.6vw,2.25rem)/1.12 Montserrat,ui-sans-serif,system-ui,sans-serif;letter-spacing:-.022em;text-wrap:balance}
  p.lead{margin-top:.75rem;color:#6b6a66;text-wrap:pretty}
  .actions{margin-top:1.75rem;display:grid;gap:.625rem}
  .btn{display:flex;height:3rem;align-items:center;justify-content:center;border-radius:6px;font:600 .875rem/1 Montserrat,ui-sans-serif,system-ui,sans-serif;
    text-decoration:none;border:1px solid #e6e4df;color:#1c1c1a;background:#fff;cursor:pointer;width:100%}
  .btn.primary{background:#121211;border-color:#121211;color:#FBFAF8}
  .btn:active{transform:scale(.98)}
</style>
</head>
<body>
<main>
  <img src="/icons/icon-192.png" alt="Floors NG">
  <p class="eyebrow">No connection</p>
  <h1>You're offline right now</h1>
  <p class="lead">This page needs the internet. Pages you opened recently still work, and you can call or message us any time.</p>
  <div class="actions">
    <button class="btn primary" onclick="location.reload()">Try again</button>
    <a class="btn" href="tel:${SHOWROOM_PHONE}">Call ${phone}</a>
    <a class="btn" href="${whatsapp}">Chat on WhatsApp</a>
  </div>
</main>
<script>window.addEventListener("online",function(){location.reload()})</script>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}
