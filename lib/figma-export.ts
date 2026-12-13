import {
  buildDynamicMosaicGrid,
  derivePixelPalette,
  type PixelPromptButtonSize
} from "@/components/ui/pixel-prompt-button";

const SIZE_SPECS: Record<
  PixelPromptButtonSize,
  { w: number; h: number; padL: number; padR: number; fontSize: number; bolt: number }
> = {
  lg: { w: 472, h: 77, padL: 32, padR: 34, fontSize: 22, bolt: 24 },
  md: { w: 310, h: 50, padL: 20, padR: 22, fontSize: 14.5, bolt: 17 },
  sm: { w: 236, h: 38, padL: 15, padR: 16, fontSize: 12, bolt: 14 }
};

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Build a self-contained SVG of PixelPromptButton using Figma-safe attributes
 * (hex stop-colors with explicit stop-opacity, clipPath, editable <text>, vector bolt).
 */
export function buildPixelPromptButtonSvg({
  label = "Generate & copy prompt",
  size = "lg",
  showIcon = true,
  baseColor = "#2c5cf5",
  highlightColor = "#bfd6ff",
  hoverGradientColor,
  textColor = "#ffffff",
  pixelSize = 8,
  pixelGap = 1,
  pixelRadius = 0,
  pixelContrast = 65,
  gradientStart = 100,
  gradientEnd = 0
}: {
  label?: string;
  size?: PixelPromptButtonSize;
  showIcon?: boolean;
  baseColor?: string;
  highlightColor?: string;
  hoverGradientColor?: string;
  textColor?: string;
  pixelSize?: number;
  pixelGap?: number;
  pixelRadius?: number;
  pixelContrast?: number;
  gradientStart?: number;
  gradientEnd?: number;
}): string {
  const { w, h, padL, padR, fontSize, bolt } = SIZE_SPECS[size];
  const outerRx = +(h / 2).toFixed(2);
  const innerW = w - 3;
  const innerH = h - 3;
  const innerRx = +(innerH / 2).toFixed(2);

  const palette = derivePixelPalette(
    baseColor,
    highlightColor,
    pixelContrast,
    hoverGradientColor
  );
  const grid = buildDynamicMosaicGrid(pixelSize, pixelGap, palette);

  const srcW = grid.viewBoxW;
  const srcH = grid.viewBoxH;
  const scale = Math.max(innerW / srcW, innerH / srcH);
  const offsetX = 1.5 + (innerW - srcW * scale) / 2;
  const offsetY = 1.5 + (innerH - srcH * scale) / 2;
  const cellW = +(grid.cell * scale).toFixed(2);
  const cellH = +(grid.cell * scale).toFixed(2);
  const clampedRx = Math.min(4, Math.max(0, pixelRadius));
  const scaledRx = +(clampedRx * scale).toFixed(2);
  const rxAttr = scaledRx > 0 ? ` rx="${scaledRx}" ry="${scaledRx}"` : "";
  const startLvl = Math.min(1, Math.max(0, gradientStart / 100));
  const endLvl = Math.min(1, Math.max(0, gradientEnd / 100));

  const rects = grid.cells
    .map((cell) => {
      const x = +(offsetX + cell.x * scale).toFixed(2);
      const y = +(offsetY + cell.y * scale).toFixed(2);
      const rowNorm = grid.rows > 1 ? cell.r / (grid.rows - 1) : 0;
      const colNorm = grid.cols > 1 ? cell.c / (grid.cols - 1) : 0.5;
      const gradT = 1 - rowNorm;
      const gradSpan = endLvl + (startLvl - endLvl) * gradT;
      const spotLift = Math.exp(-Math.pow((colNorm - 0.52) / 0.34, 2));
      const hash = Math.abs(Math.sin(cell.r * 19.37 + cell.c * 47.91 + 77.91) * 43758.5453) % 1;
      const cellOpacity = +Math.min(
        1,
        Math.max(0, 0.14 + gradSpan * (0.28 + 0.54 * spotLift * (0.35 + 0.65 * hash)))
      ).toFixed(2);
      const fillHex =
        spotLift * gradSpan > 0.42
          ? palette.hoverPalette[
              Math.min(
                palette.hoverPalette.length - 1,
                Math.round(hash * (palette.hoverPalette.length - 1))
              )
            ]
          : cell.fill;
      return `    <rect x="${x}" y="${y}" width="${cellW}" height="${cellH}"${rxAttr} fill="${fillHex}" fill-opacity="${cellOpacity}" />`;
    })
    .join("\n");

  const safeTextColor = escapeXml(textColor || "#ffffff");
  const textX = +(1.5 + padL).toFixed(2);
  const textY = +(h / 2 + fontSize * 0.35).toFixed(2);
  const boltX = +(w - 1.5 - padR - bolt).toFixed(2);
  const boltY = +((h - bolt) / 2).toFixed(2);
  const boltScale = +(bolt / 24).toFixed(4);

  const boltMarkup = showIcon
    ? `\n  <g transform="translate(${boltX}, ${boltY}) scale(${boltScale})">\n    <path d="M13.5 3.2L6.2 12.6h5.5l-1 8.2 7.5-9.8h-5.6l.9-7.8z" stroke="${safeTextColor}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none" />\n  </g>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">
  <defs>
    <clipPath id="ppb-pill-clip">
      <rect x="1.5" y="1.5" width="${innerW}" height="${innerH}" rx="${innerRx}" />
    </clipPath>
    <linearGradient id="ppb-rim-grad" x1="0" y1="0" x2="0" y2="${h}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${palette.rimTop}" stop-opacity="0.95" />
      <stop offset="52%" stop-color="${palette.base}" stop-opacity="0.78" />
      <stop offset="100%" stop-color="${palette.rimBottom}" stop-opacity="0.88" />
    </linearGradient>
    <linearGradient id="ppb-inner-grad" x1="0" y1="1.5" x2="0" y2="${h - 1.5}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${palette.innerTop}" />
      <stop offset="48%" stop-color="${palette.base}" />
      <stop offset="100%" stop-color="${palette.innerBottom}" />
    </linearGradient>
    <linearGradient id="ppb-top-sheen" x1="0" y1="1.5" x2="0" y2="6.5" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#dcecff" stop-opacity="0.72" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="ppb-bottom-sheen" x1="0" y1="${h - 6.5}" x2="0" y2="${h - 1.5}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${palette.rimBottom}" stop-opacity="0" />
      <stop offset="100%" stop-color="${palette.rimBottom}" stop-opacity="0.45" />
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="${w}" height="${h}" rx="${outerRx}" fill="url(#ppb-rim-grad)" />
  <g clip-path="url(#ppb-pill-clip)">
    <rect x="1.5" y="1.5" width="${innerW}" height="${innerH}" fill="url(#ppb-inner-grad)" />
${rects}
    <rect x="1.5" y="1.5" width="${innerW}" height="5" fill="url(#ppb-top-sheen)" />
    <rect x="1.5" y="${h - 6.5}" width="${innerW}" height="5" fill="url(#ppb-bottom-sheen)" />
  </g>
  <text x="${textX}" y="${textY}" fill="${safeTextColor}" font-family="Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="${fontSize}" font-weight="600" letter-spacing="-0.018em">${escapeXml(label)}</text>${boltMarkup}
</svg>`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback for HTTP LAN origins
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    ta.style.pointerEvents = "none";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

async function ensurePngBlob(blob: Blob): Promise<Blob> {
  if (blob.type === "image/png") return blob;
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode screenshot image."));
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    ctx.drawImage(img, 0, 0);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("PNG conversion failed."))),
        "image/png"
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function copyImageBlobToClipboard(
  blob: Blob
): Promise<{ ok: boolean; error?: string }> {
  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    typeof navigator.clipboard.write !== "function" ||
    typeof ClipboardItem === "undefined"
  ) {
    return {
      ok: false,
      error: "Image clipboard requires localhost or HTTPS. Open on localhost:3000 or use Export."
    };
  }
  try {
    const pngBlob = await ensurePngBlob(blob);
    await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Clipboard blocked by browser. Open on localhost:3000 or use Export."
    };
  }
}

/**
 * Build an editable Figma SVG for SilkDesignsCard (300x300 frame with
 * outer #dedfd3 border, clipped shader layer, notched #fffff4 cream SVG path,
 * and editable Figma <text> layers).
 */
export function buildSilkDesignsCardFigmaSvg({
  colorTopLeft = "#ffe03d",
  colorRight = "#ff2e93",
  colorMiddle = "#7b2cbf",
  colorTopRight = "#a8e6ff",
  shaderDataUrl,
}: {
  colorTopLeft?: string;
  colorRight?: string;
  colorMiddle?: string;
  colorTopRight?: string;
  shaderDataUrl?: string | null;
}): string {
  const shaderLayer = shaderDataUrl
    ? `    <image href="${shaderDataUrl}" x="10" y="10" width="280" height="208" preserveAspectRatio="xMidYMid slice" />`
    : `    <rect x="10" y="10" width="280" height="208" fill="url(#sdc-bg-grad)" />`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300" fill="none">
  <defs>
    <clipPath id="sdc-inner-clip">
      <rect x="10" y="10" width="280" height="280" rx="26" />
    </clipPath>
    <linearGradient id="sdc-bg-grad" x1="10" y1="10" x2="290" y2="218" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${escapeXml(colorTopLeft)}" />
      <stop offset="48%" stop-color="${escapeXml(colorMiddle)}" />
      <stop offset="82%" stop-color="${escapeXml(colorRight)}" />
      <stop offset="100%" stop-color="${escapeXml(colorTopRight)}" />
    </linearGradient>
  </defs>
  <rect id="Outer Frame" x="0" y="0" width="300" height="300" rx="36" fill="#dedfd3" />
  <g id="Inner Card" clip-path="url(#sdc-inner-clip)">
    <rect x="10" y="10" width="280" height="280" fill="#fffff4" />
${shaderLayer}
    <path id="Cream Panel" d="M 10 166 Q 10 148 28 148 L 134 148 C 160 148, 166 194, 194 194 L 272 194 Q 290 194 290 212 L 290 290 L 10 290 Z" fill="#fffff4" />
    <text id="Title" x="30" y="180" fill="#161616" font-family="Inter, sans-serif" font-size="17" font-weight="600" letter-spacing="-0.02em">Designs</text>
    <text id="Subtitle" x="30" y="198" fill="#82827c" font-family="Inter, sans-serif" font-size="11.5" font-weight="500">Web &amp; App Designs</text>
    <text id="Tags Count" x="30" y="266" fill="#141413" font-family="Inter, sans-serif" font-size="38" font-weight="800" letter-spacing="-0.04em">04</text>
    <text id="Tags Label" x="84" y="266" fill="#575752" font-family="Inter, sans-serif" font-size="12.5" font-weight="600">Tags</text>
    <text id="Shots Label" x="270" y="266" text-anchor="end" fill="#767670" font-family="Inter, sans-serif" font-size="12.5" font-weight="600">1012 Shots</text>
  </g>
</svg>`;
}

/**
 * Build a compact Markdown (.md) document with a standalone HTML file
 * tailored for Figma Make (avoids TSX paste-length truncation).
 */
export function buildFigmaMakeMarkdown({
  componentId,
  componentName,
  usageSnippet,
}: {
  componentId: string;
  componentName: string;
  usageSnippet: string;
}): string {
  const htmlByComponent: Record<string, string> = {
    "silk-designs-card": `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Designs Card</title>
<style>
  html,body{margin:0;height:100%;background:transparent;display:grid;place-items:center;font-family:Inter,system-ui,sans-serif}
  .card{width:300px;height:300px;padding:10px;border-radius:36px;background:#dedfd3;box-sizing:border-box;transition:transform .25s cubic-bezier(.22,1,.36,1);cursor:pointer}
  .inner{width:100%;height:100%;border-radius:26px;overflow:hidden;position:relative;background:#fffff4}
  .shader{position:absolute;inset:0 0 26% 0;background:radial-gradient(circle at 14% 14%,#ffe03d,transparent 55%),radial-gradient(circle at 88% 16%,#a8e6ff,transparent 52%),radial-gradient(circle at 90% 72%,#ff2e93,transparent 58%),linear-gradient(135deg,#ffe03d,#7b2cbf 52%,#ff2e93)}
  canvas{width:100%;height:100%;display:block}
  svg.panel{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .tab{position:absolute;top:152px;left:20px}
  .tab h2{margin:0;font-size:17px;font-weight:600;color:#161616;letter-spacing:-.02em}
  .tab p{margin:3px 0 0;font-size:11.5px;font-weight:500;color:#82827c}
  .foot{position:absolute;left:20px;right:20px;bottom:18px;display:flex;align-items:baseline;justify-content:space-between}
  .num{font-size:38px;font-weight:800;line-height:.95;letter-spacing:-.04em;color:#141413}
  .lbl{font-size:12.5px;font-weight:600;color:#575752;margin-left:7px}
  .shots{font-size:12.5px;font-weight:600;color:#767670}
</style>
</head>
<body>
<div class="card" id="card">
  <div class="inner">
    <div class="shader"><canvas id="gl" width="560" height="440"></canvas></div>
    <svg class="panel" viewBox="0 0 280 280" fill="none"><path d="M0 156Q0 138 18 138L124 138C150 138 156 184 184 184L262 184Q280 184 280 202L280 280L0 280Z" fill="#fffff4"/></svg>
    <div class="tab"><h2>Designs</h2><p>Web &amp; App Designs</p></div>
    <div class="foot"><div><span class="num">04</span><span class="lbl">Tags</span></div><span class="shots">1012 Shots</span></div>
  </div>
</div>
<script>
const card=document.getElementById('card');
card.onpointermove=e=>{const r=card.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width,ny=(e.clientY-r.top)/r.height;card.style.transform=\`perspective(900px) translateY(-6px) rotateX(\${(.5-ny)*32}deg) rotateY(\${(nx-.5)*32}deg)\`};
card.onpointerleave=()=>card.style.transform='none';
</script>
</body>
</html>`,

    "growth-poster": `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Growth Poster</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@600&family=Playfair+Display:ital,wght@1,500&display=swap" rel="stylesheet">
<style>
  html,body{margin:0;min-height:100vh;background:#09090d;display:grid;place-items:center}
  .poster{position:relative;width:min(92vw,460px);aspect-ratio:474/581;container-type:inline-size;background:#fafafa;overflow:hidden;border-radius:6px}
  canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  .copy{position:absolute;left:67.5%;top:45%;line-height:1.18;color:#0c0c14;white-space:nowrap}
  .copy i{font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:500;font-size:3.1cqw;display:block}
  .copy span{font-family:Inter,sans-serif;font-weight:600;font-size:2.55cqw;display:block;letter-spacing:-.01em}
  .g{margin:1.2cqw 0 0 5.2cqw}
  .foot{position:absolute;bottom:3.1cqw;left:5.2%;font:600 1.45cqw Inter,sans-serif;color:#fff}
</style>
</head>
<body>
<div class="poster">
  <canvas id="cv" width="948" height="1162"></canvas>
  <div class="copy"><i>Change</i><span>is inevitable -</span><i class="g">Growth</i><span class="g" style="margin-top:0">is optional.</span></div>
  <div class="foot">@DANNEUENHAUS</div>
</div>
<script>
const cv=document.getElementById('cv'),x=cv.getContext('2d'),W=948,H=1162,C=['#14122b','#2f7bf0','#4cf04a','#8fefff','#fbfbfb'];
x.fillStyle=C[4];x.fillRect(0,0,W,H);x.filter='blur(5px)';
const h=H/22*.95,sw=.22*W,m=60,y0=-sw*.6-h*2,n=Math.ceil((H+sw*1.6)/h)+4;
for(let j=0;j<n;j++){const y=y0+j*h,t=Math.max(0,Math.min(1.3,(y+sw*.5)/H)),ex=W*(.19+.9*Math.pow(t,1.6)),sx=W*(.1+.2*Math.min(1,t)),g=x.createLinearGradient(sx,0,Math.max(sx+50,ex),0);g.addColorStop(0,C[0]);g.addColorStop(.28,C[1]);g.addColorStop(.52,C[2]);g.addColorStop(.78,C[3]);g.addColorStop(1,C[4]);x.beginPath();x.moveTo(-m,y-m*.22);x.lineTo(W+m,y+(W+m)*.22);x.lineTo(W+m,y+h+(W+m)*.22+2);x.lineTo(-m,y+h-m*.22+2);x.closePath();x.fillStyle=g;x.fill()}
</script>
</body>
</html>`,

    "paper-burn": `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Paper Burn Button</title>
<style>
  html,body{margin:0;min-height:100vh;background:#09090d;display:grid;place-items:center;font-family:Inter,system-ui,sans-serif}
  .wrap{position:relative;display:grid;place-items:center}
  .burn-btn{position:relative;width:284px;height:52px;border-radius:999px;border:none;background:#f4efe4;color:#1b1815;font-size:15px;font-weight:600;cursor:pointer;overflow:hidden;transition:transform .2s ease}
  .burn-btn:active{transform:scale(.98)}
  .ember{position:absolute;inset:0;background:radial-gradient(circle at var(--x,50%) var(--y,50%),#ff6a1a 0%,#1d1714 45%,transparent 75%);opacity:var(--p,0);mix-blend-mode:multiply;pointer-events:none;transition:opacity .12s linear}
  .restore{display:none;height:36px;padding:0 16px;border-radius:999px;border:1px solid #32323c;background:#18181c;color:#f4f4f5;font-size:13px;font-weight:500;cursor:pointer}
</style>
</head>
<body>
<div class="wrap">
  <button class="burn-btn" id="btn">Hold to burn<span class="ember" id="ember"></span></button>
  <button class="restore" id="rst">Restore</button>
</div>
<script>
const btn=document.getElementById('btn'),rst=document.getElementById('rst');let p=0,hold=false,raf=0;
function tick(){p=hold?Math.min(1,p+.02):Math.max(0,p-.04);btn.style.setProperty('--p',p);btn.style.opacity=1-p*.92;if(p>=1){btn.style.display='none';rst.style.display='inline-block';return}if(hold||p>0)raf=requestAnimationFrame(tick)}
btn.onpointerdown=e=>{const r=btn.getBoundingClientRect();btn.style.setProperty('--x',((e.clientX-r.left)/r.width*100)+'%');btn.style.setProperty('--y',((e.clientY-r.top)/r.height*100)+'%');hold=true;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)};
window.onpointerup=()=>{hold=false};
rst.onclick=()=>{p=0;btn.style.opacity=1;btn.style.setProperty('--p',0);btn.style.display='inline-block';rst.style.display='none'};
</script>
</body>
</html>`,

    "pixel-prompt-button": `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Pixel Prompt Button</title>
<style>
  html,body{margin:0;min-height:100vh;background:#09090d;display:grid;place-items:center;font-family:Inter,system-ui,sans-serif}
  .pill{position:relative;display:inline-flex;align-items:center;gap:12px;height:50px;padding:0 22px;border-radius:999px;border:1px solid #5985ff;background:linear-gradient(180deg,#3d6df8,#214ed6);color:#fff;font-size:14.5px;font-weight:600;cursor:pointer;overflow:hidden}
  .pill::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(191,214,255,.35) 1.5px,transparent 1.5px);background-size:9px 9px;opacity:.65;pointer-events:none}
  .pill span,.pill svg{position:relative;z-index:1}
</style>
</head>
<body>
<button class="pill" onclick="this.querySelector('span').textContent='Copied!'">
  <span>Generate &amp; copy prompt</span>
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M13.5 3.2L6.2 12.6h5.5l-1 8.2 7.5-9.8h-5.6l.9-7.8z" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>
</button>
</body>
</html>`,

    "heat-distortion": `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Heat Distortion</title>
<style>
  html,body{margin:0;min-height:100vh;background:#09090d;display:grid;place-items:center;font-family:Inter,system-ui,sans-serif}
  canvas{width:360px;height:360px;border-radius:12px;border:1px solid #24242b}
</style>
</head>
<body>
<canvas id="hd" width="512" height="512"></canvas>
<script>
const cv=document.getElementById('hd'),ctx=cv.getContext('2d');let t=0;
function loop(){t+=.03;ctx.fillStyle='#09090d';ctx.fillRect(0,0,512,512);ctx.fillStyle='#f4f4f5';ctx.font='700 48px Inter,sans-serif';ctx.textAlign='center';for(let y=180;y<340;y+=4){ctx.save();ctx.beginPath();ctx.rect(0,y,512,4);ctx.clip();ctx.fillText('SHIMMER',256+Math.sin(y*.08+t*3)*6,270);ctx.restore()}requestAnimationFrame(loop)}
loop();
</script>
</body>
</html>`,
    "card-reveal": `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Card Reveal</title>
<style>
  html,body{margin:0;min-height:100vh;background:#161616;color:#fff;font-family:Inter,system-ui,sans-serif;overflow:hidden}
  .stage{position:relative;height:100vh;background-image:linear-gradient(#2c2c2c 1px,transparent 1px),linear-gradient(90deg,#2c2c2c 1px,transparent 1px);background-size:240px 280px;background-position:calc(50% - 120px) calc(50% - 140px)}
  .card{position:absolute;left:50%;top:50%;width:240px;height:280px;transform:translate(-50%,-50%);background:#fff;color:#111;padding:20px;cursor:pointer;transition:all .7s cubic-bezier(.22,1,.36,1)}
  .card.open{width:100vw;height:100vh}
  .tag{position:absolute;padding:4px 8px;font:600 11px/1 monospace;text-transform:uppercase;border-radius:2px}
</style>
</head>
<body>
<main class="stage">
  <span class="tag" style="left:24%;top:12%;background:#d6f56a;color:#1a2400">Memento mori</span>
  <span class="tag" style="left:76%;top:28%;background:#a56cc1;color:#fff">Stoicism</span>
  <span class="tag" style="left:14%;top:68%;background:#8be58b;color:#06260a">Self-mastery</span>
  <section class="card" onclick="this.classList.toggle('open')">
    <h1 style="margin:0;font-size:17px;font-weight:500">Have an idea?<br>We'll make it real.</h1>
  </section>
</main>
</body>
</html>`,
  };

  const htmlSource =
    htmlByComponent[componentId] ??
    `<!DOCTYPE html>\n<html><body><!-- ${componentName} --></body></html>`;

  return `# ${componentName} — Standalone HTML for Figma Make

Build and render this interactive **${componentName}** component using the standalone HTML file below.

## Configured Props Reference
\`\`\`tsx
${usageSnippet}
\`\`\`

## Standalone \`index.html\`
\`\`\`html
${htmlSource}
\`\`\`
`;
}

/**
 * Build a ready-to-paste Figma Make prompt containing the component spec and TSX source.
 */
export function buildFigmaMakePrompt({
  componentName,
  usageSnippet,
  sourceCode,
}: {
  componentName: string;
  usageSnippet: string;
  sourceCode: string;
}): string {
  return `Build and render the interactive "${componentName}" component in React using this exact implementation and configured props.

Usage:
\`\`\`tsx
${usageSnippet}
\`\`\`

Component Source (${componentName}):
\`\`\`tsx
${sourceCode}
\`\`\``;
}
