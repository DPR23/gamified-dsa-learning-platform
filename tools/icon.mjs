// node tools/icon.mjs   draws the app icon: ios/QuackTheCode/Assets.xcassets/AppIcon.appiconset/icon.png, 1024 x 1024, no transparency
import { createRequire } from 'module'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire('/usr/lib/node_modules/'); let pw; try { pw = require('playwright'); } catch { pw = (await import('playwright')).default; }
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'ios/QuackTheCode/Assets.xcassets/AppIcon.appiconset/icon.png');
const page = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;width:1024px;height:1024px;overflow:hidden;position:relative;background:linear-gradient(#8fd8dc,#d9f2e2 56%)}
#sun{position:absolute;left:512px;top:470px;width:0;height:0}#sun i{position:absolute;border-radius:50%;transform:translate(-50%,-50%)}
#sun i:nth-child(1){width:900px;height:900px;background:#fff3c4;opacity:.55}#sun i:nth-child(2){width:680px;height:680px;background:#fffbe6}
#sea{position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(#35b6c4,#17788a)}
#duck{position:absolute;left:102px;top:92px;width:820px}#duck svg{display:block;width:100%;height:auto;overflow:visible}
#front{position:absolute;left:-40px;bottom:0;width:1104px;height:250px}
</style><div id="sun"><i></i><i></i></div><div id="sea"></div><div id="duck"></div>
<svg id="front" viewBox="0 0 1104 200" preserveAspectRatio="none"><path d="M0 60q69-52 138 0t138 0 138 0 138 0 138 0 138 0 138 0 138 0V200H0z" fill="#fff"/><path d="M0 78q69-52 138 0t138 0 138 0 138 0 138 0 138 0 138 0 138 0V200H0z" fill="#1f93a5"/></svg>`;
const br = await pw.chromium.launch(), p = await br.newPage({ viewport: { width: 1024, height: 1024 } });
await p.setContent(page); await p.addScriptTag({ path: path.join(root, 'js/art.js') });
await p.evaluate(() => { document.querySelector('#duck').innerHTML = Q.art.duck({ mood: 'happy', color: 'yellow', hat: null }); });
await p.waitForTimeout(200); await p.screenshot({ path: out, animations: 'disabled' }); await br.close(); console.log(path.relative(process.cwd(), out));
