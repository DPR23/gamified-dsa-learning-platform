/* The iPhone and iPad app: the same game inside a small native shell (see ios/). In a browser this file does nothing but show the links to the rules. */
(() => {
  const Q = (window.Q = window.Q || {}), port = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.quack;
  Q.native = !!port;
  Q.tellApp = (m) => { if (port) try { port.postMessage(m); } catch (e) {} };

  /* privacy, terms, licences and help open on top of the game, and as plain pages if that fails */
  Q.paper = async (name) => {
    try { const r = await fetch(name + ".html"); if (!r.ok) throw 0; const d = new DOMParser().parseFromString(await r.text(), "text/html"), m = d.querySelector("main"); if (!m) throw 0;
      m.querySelectorAll("[data-web]").forEach((x) => Q.native && x.remove()); m.querySelectorAll("[data-app]").forEach((x) => !Q.native && x.remove());
      const box = Q.dialog(`<div class="paper">${m.innerHTML}</div>`, { cls: "paperbox", label: (d.querySelector("h1") || {}).textContent || name }); box.scrollTop = 0;
      box.querySelectorAll('a[href$=".html"]').forEach((a) => (a.onclick = (e) => { e.preventDefault(); Q.paper(a.getAttribute("href").replace(".html", "")); }));
    } catch (e) { if (!Q.native) location.href = name + ".html"; else Q.toast("<span><b>That page didn't open</b>Close the app and try again.</span>"); }
  };
  if (!port) return;

  document.documentElement.classList.add("app"); const vp = document.querySelector("meta[name=viewport]"); vp.content += ", viewport-fit=cover";
  /* a tap you can feel, next to the sounds */
  const feel = { good: "light", bad: "error", hit: "medium", big: "heavy", hurt: "heavy", shield: "light", star: "success", win: "success", rank: "success", lose: "error" }, play = Q.sfx;
  Q.sfx = (n, k) => { if (feel[n] && !(Q.S && Q.S.set.calm)) Q.tellApp({ feel: feel[n] }); play(n, k); };
  /* the strip behind the clock follows the page */
  const strip = () => Q.tellApp({ top: document.body.classList.contains("v-title") ? "sky" : "page" });
  new MutationObserver(strip).observe(document.body, { attributes: true, attributeFilter: ["class"] });
})();
