"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { copyTextToClipboard } from "@/lib/figma-export";
import { DocsLeftSidebar } from "@/components/studio/DocsLeftSidebar";

const QUICK_START_TSX = `import { SilkDesignsCard } from "@/components/ui/silk-designs-card";
import { PaperBurn } from "@/components/ui/paper-burn";

export default function Demo() {
  return (
    <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
      <SilkDesignsCard speed={0.55} foldScale={2.35} relief={1.45} />
      <PaperBurn label="Hold to burn" holdDuration={1400} />
    </div>
  );
}`;

const FIGMA_MAKE_EXAMPLE = `# SilkDesignsCard — Standalone HTML for Figma Make

## Configured Props Reference
\`\`\`tsx
<SilkDesignsCard speed={0.55} foldScale={2.35} relief={1.45} />
\`\`\`

## Standalone \`index.html\`
\`\`\`html
<!-- Self-contained HTML + CSS + JS ready to paste into Figma Make -->
\`\`\``;

type GuideTrack = "react" | "figma-make";

export function DocsClient({ initialGuide = "react" }: { initialGuide?: GuideTrack }) {
  const [activeGuide, setActiveGuide] = React.useState<GuideTrack>(initialGuide);
  const [activeToc, setActiveToc] = React.useState("introduction");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  React.useEffect(() => {
    setActiveGuide(initialGuide);
  }, [initialGuide]);

  const handleCopy = async (text: string, key: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  const handleSwitchGuide = (guide: GuideTrack) => {
    setActiveGuide(guide);
    setActiveToc("introduction");
  };

  const tocItems =
    activeGuide === "react"
      ? [
          { id: "introduction", label: "Introduction" },
          { id: "installation", label: "Installation" },
          { id: "usage", label: "Usage & Props" },
          { id: "accessibility", label: "Accessibility & Performance" },
          { id: "components-index", label: "Component Index" },
        ]
      : [
          { id: "introduction", label: "Introduction" },
          { id: "installation", label: "Exporting for Figma Make" },
          { id: "usage", label: "Figma Make & Canvas Workflow" },
          { id: "figma-make-format", label: "Markdown (.md) Output" },
          { id: "components-index", label: "Component Index" },
        ];

  const h2Cls =
    "m-0 text-[21px] font-semibold tracking-[-0.02em] text-[#f4f4f5]";
  const pCls = "m-0 text-[14.5px] leading-[1.7] text-[#a1a1aa]";
  const miniCardCls =
    "p-4 rounded-[10px] border border-[#222229] bg-[#111115] flex flex-col gap-1.5 transition-[border-color,background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#32323c] hover:bg-[#141419] hover:-translate-y-[2px]";
  const codeCardCls =
    "rounded-[10px] border border-[#222229] bg-[#0e0e12] overflow-hidden";
  const thCls =
    "text-left px-3.5 py-2.5 text-[11.5px] font-semibold text-[#8b8b97] border-b border-[#24242b]";
  const tdCls =
    "px-3.5 py-[11px] border-b border-[#1b1b22] text-[#d4d4d8] align-top";

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] flex flex-col font-sans">
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[244px_minmax(0,1fr)_216px] max-w-[1480px] w-full mx-auto">
        <DocsLeftSidebar
          activeHref={activeGuide === "figma-make" ? "/docs/figma-make" : "/docs/react"}
        />

        {/* CENTER DOCUMENTATION */}
        <main className="min-w-0 w-full mx-auto px-4 py-[22px] pb-16 md:px-11 md:pt-8 md:pb-24 flex flex-col gap-9 max-w-[860px]">
          <section id="introduction" className="flex flex-col gap-3.5">
            <div className="text-[12px] font-semibold text-[#facc15]">
              DOCUMENTATION
            </div>
            <h1 className="m-0 text-[32px] font-semibold tracking-[-0.025em] text-[#f4f4f5]">
              Zombie UI Documentation
            </h1>
            <p className={pCls}>
              Zombie UI is an open-source collection of interactive React
              components, WebGL1 fragment shaders, and design engineer tools
              built for{" "}
              <strong className="text-[#f4f4f5]">Figma to React</strong> and{" "}
              <strong className="text-[#f4f4f5]">HTML to Figma Make</strong>{" "}
              workflows. Every component is self-contained with zero external
              animation or UI package dependencies.
            </p>
            <div className="px-4 py-3.5 rounded-[10px] border border-[rgba(250,204,21,0.28)] bg-[rgba(250,204,21,0.06)] text-[13.5px] leading-[1.6] text-[#e4e4e7]">
              <strong className="text-[#fde047]">No package lock-in:</strong>{" "}
              You never install a black-box npm library. Choose your target
              workflow below — copy TSX for React/Next.js or copy standalone HTML
              Markdown for Figma Make.
            </div>

            <div
              className="inline-flex items-center gap-1.5 p-1 rounded-[10px] border border-[#24242b] bg-[#111115] self-start"
              role="tablist"
              aria-label="Documentation track"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeGuide === "react"}
                className={`h-[34px] px-3.5 rounded-[7px] border text-[13px] cursor-pointer transition-colors duration-150 ${
                  activeGuide === "react"
                    ? "bg-[rgba(250,204,21,0.14)] border-[rgba(250,204,21,0.36)] text-[#facc15] font-semibold"
                    : "border-transparent bg-transparent text-[#a1a1aa] font-medium hover:text-[#f4f4f5]"
                }`}
                onClick={() => handleSwitchGuide("react")}
              >
                React / Next.js
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeGuide === "figma-make"}
                className={`h-[34px] px-3.5 rounded-[7px] border text-[13px] cursor-pointer transition-colors duration-150 ${
                  activeGuide === "figma-make"
                    ? "bg-[rgba(250,204,21,0.14)] border-[rgba(250,204,21,0.36)] text-[#facc15] font-semibold"
                    : "border-transparent bg-transparent text-[#a1a1aa] font-medium hover:text-[#f4f4f5]"
                }`}
                onClick={() => handleSwitchGuide("figma-make")}
              >
                Figma Make
              </button>
            </div>
          </section>

          {activeGuide === "react" ? (
            <>
              <section id="installation" className="flex flex-col gap-3.5">
                <h2 className={h2Cls}>Installation (React &amp; Next.js)</h2>
                <p className={pCls}>
                  Zombie UI components have zero external animation or UI
                  library dependencies. Open any playground, customize the
                  parameters in the <code className="text-[#fde047]">Props</code>{" "}
                  panel, and click{" "}
                  <strong className="text-[#f4f4f5]">Copy TSX</strong> or{" "}
                  <strong className="text-[#f4f4f5]">Download TSX</strong> to
                  drop the file into{" "}
                  <code className="text-[#fde047]">components/ui/</code> in your
                  Next.js, Vite, or React app.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className={miniCardCls}>
                    <div className="text-[14px] font-semibold text-[#f4f4f5]">
                      1. Copy or Download TSX
                    </div>
                    <p className={`${pCls} !text-[13px]`}>
                      Each component is a single self-contained{" "}
                      <code>.tsx</code> file with inline types, WebGL/SVG logic,
                      and styles.
                    </p>
                  </div>
                  <div className={miniCardCls}>
                    <div className="text-[14px] font-semibold text-[#f4f4f5]">
                      2. Drop into components/ui/
                    </div>
                    <p className={`${pCls} !text-[13px]`}>
                      Compatible with React 18 &amp; 19, Next.js App Router (
                      <code>&quot;use client&quot;</code>), and TypeScript strict
                      mode.
                    </p>
                  </div>
                </div>
              </section>

              <section id="usage" className="flex flex-col gap-3.5">
                <h2 className={h2Cls}>Usage &amp; Props</h2>
                <p className={pCls}>
                  Import the component directly from{" "}
                  <code className="text-[#fde047]">@/components/ui/</code> and
                  pass props generated from the live playground.
                </p>

                <div className={codeCardCls}>
                  <div className="flex items-center justify-between px-3.5 py-[9px] border-b border-[#1e1e25] bg-[#111116] text-[12px] text-[#a1a1aa]">
                    <span>Example usage in React / Next.js</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(QUICK_START_TSX, "quickstart")}
                      className={`h-[25px] px-[9px] rounded-[6px] border border-[#272730] bg-[#141418] text-[11.5px] cursor-pointer ${
                        copiedKey === "quickstart"
                          ? "text-[#facc15]"
                          : "text-[#d4d4d8]"
                      }`}
                    >
                      {copiedKey === "quickstart" ? "Copied" : "Copy JSX"}
                    </button>
                  </div>
                  <pre className="m-0 px-4 py-3.5 overflow-x-auto font-mono text-[12.5px] leading-[1.6] text-[#e4e4e7]">
                    <code>{QUICK_START_TSX}</code>
                  </pre>
                </div>
              </section>

              <section id="accessibility" className="flex flex-col gap-3">
                <h2 className={h2Cls}>Accessibility &amp; Performance</h2>
                <p className={pCls}>
                  Components respect <code>prefers-reduced-motion: reduce</code>{" "}
                  by rendering static frames and skipping tilt or count-up motion
                  when requested by the OS. WebGL shaders include CSS gradient
                  fallbacks when WebGL contexts are unavailable, and interactive
                  elements preserve keyboard focusability with visible focus
                  rings.
                </p>
              </section>

              <section id="components-index" className="flex flex-col gap-3.5">
                <h2 className={h2Cls}>React Component Index</h2>
                <div className={codeCardCls}>
                  <table className="w-full border-collapse text-[13px]">
                    <thead>
                      <tr>
                        <th className={thCls}>Component</th>
                        <th className={thCls}>Engine</th>
                        <th className={thCls}>Target File</th>
                        <th className={thCls}>Playground</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className={`${tdCls} font-semibold`}>Silk Designs Card</td>
                        <td className={tdCls}>WebGL1 fBm + SVG</td>
                        <td className={tdCls}><code>components/ui/silk-designs-card.tsx</code></td>
                        <td className={tdCls}>
                          <Link href="/playground/silk-designs-card" className="text-[#facc15]">
                            <span className="inline-flex items-center gap-1">
                              <span>Open</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </td>
                      </tr>
                      <tr>
                        <td className={`${tdCls} font-semibold`}>Growth Poster</td>
                        <td className={tdCls}>2D Canvas + Type</td>
                        <td className={tdCls}><code>components/ui/growth-poster.tsx</code></td>
                        <td className={tdCls}>
                          <Link href="/playground/growth-poster" className="text-[#facc15]">
                            <span className="inline-flex items-center gap-1">
                              <span>Open</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </td>
                      </tr>
                      <tr>
                        <td className={`${tdCls} font-semibold`}>Paper Burn</td>
                        <td className={tdCls}>WebGL1 + Ash Particles</td>
                        <td className={tdCls}><code>components/ui/paper-burn.tsx</code></td>
                        <td className={tdCls}>
                          <Link href="/playground/paper-burn" className="text-[#facc15]">
                            <span className="inline-flex items-center gap-1">
                              <span>Open</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </td>
                      </tr>
                      <tr>
                        <td className={`${tdCls} font-semibold`}>Pixel Prompt Button</td>
                        <td className={tdCls}>Animated SVG Mosaic</td>
                        <td className={tdCls}><code>components/ui/pixel-prompt-button.tsx</code></td>
                        <td className={tdCls}>
                          <Link href="/playground/pixel-prompt-button" className="text-[#facc15]">
                            <span className="inline-flex items-center gap-1">
                              <span>Open</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </td>
                      </tr>
                      <tr>
                        <td className={`${tdCls} font-semibold`}>Heat Distortion</td>
                        <td className={tdCls}>WebGL1 Refraction</td>
                        <td className={tdCls}><code>components/ui/heat-distortion.tsx</code></td>
                        <td className={tdCls}>
                          <Link href="/playground/heat-distortion" className="text-[#facc15]">
                            <span className="inline-flex items-center gap-1">
                              <span>Open</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            <>
              <section id="installation" className="flex flex-col gap-3.5">
                <h2 className={h2Cls}>Exporting for Figma Make</h2>
                <p className={pCls}>
                  Large React shader files (such as <code>paper-burn.tsx</code>{" "}
                  at 62 KB) can exceed single-paste prompt limits in Figma Make.
                  Every Zombie UI playground includes a{" "}
                  <strong className="text-[#f4f4f5]">Copy for Figma Make</strong>{" "}
                  action that generates a compact Markdown (<code>.md</code>)
                  specification containing a standalone <code>index.html</code>{" "}
                  ready to paste.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className={miniCardCls}>
                    <div className="text-[14px] font-semibold text-[#f4f4f5]">
                      Copy SVG for Figma (Editable Vectors)
                    </div>
                    <p className={`${pCls} !text-[13px]`}>
                      Available on <strong>Silk Designs Card</strong> and{" "}
                      <strong>Pixel Prompt Button</strong>. Copies layered SVG
                      frames, clipped gradients, paths, and editable{" "}
                      <code>&lt;text&gt;</code> nodes. Press{" "}
                      <code>Ctrl+V</code> / <code>Cmd+V</code> in Figma to edit
                      layers natively.
                    </p>
                  </div>
                  <div className={miniCardCls}>
                    <div className="text-[14px] font-semibold text-[#f4f4f5]">
                      Copy PNG for Figma (WebGL &amp; Canvas)
                    </div>
                    <p className={`${pCls} !text-[13px]`}>
                      Available on <strong>Growth Poster</strong>,{" "}
                      <strong>Paper Burn</strong>, and{" "}
                      <strong>Heat Distortion</strong>. Captures a crisp
                      high-res PNG snapshot (with transparent cutouts on Paper
                      Burn) straight to your clipboard.
                    </p>
                  </div>
                </div>
              </section>

              <section id="usage" className="flex flex-col gap-3.5">
                <h2 className={h2Cls}>Figma Make &amp; Canvas Workflow</h2>
                <p className={pCls}>
                  Use Zombie UI to bridge{" "}
                  <strong className="text-[#f4f4f5]">HTML to Figma Make</strong>{" "}
                  and{" "}
                  <strong className="text-[#f4f4f5]">
                    React to Figma Make
                  </strong>{" "}
                  in two steps:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className={miniCardCls}>
                    <div className="text-[14px] font-semibold text-[#f4f4f5]">
                      1. Tune Props in Playground
                    </div>
                    <p className={`${pCls} !text-[13px]`}>
                      Adjust colors, speed, fold scale, or distortion live, then
                      click <strong>Copy for Figma Make</strong> in the top bar.
                    </p>
                  </div>
                  <div className={miniCardCls}>
                    <div className="text-[14px] font-semibold text-[#f4f4f5]">
                      2. Paste into Figma Make
                    </div>
                    <p className={`${pCls} !text-[13px]`}>
                      Paste the generated <code>.md</code> specification directly
                      into Figma Make to render the live HTML/CSS/WebGL
                      component without external packages.
                    </p>
                  </div>
                </div>
              </section>

              <section id="figma-make-format" className="flex flex-col gap-3.5">
                <h2 className={h2Cls}>Markdown (`.md`) Output Structure</h2>
                <p className={pCls}>
                  Each exported specification includes your active prop
                  configuration and a self-contained <code>index.html</code>{" "}
                  block.
                </p>

                <div className={codeCardCls}>
                  <div className="flex items-center justify-between px-3.5 py-[9px] border-b border-[#1e1e25] bg-[#111116] text-[12px] text-[#a1a1aa]">
                    <span>Figma Make Markdown (.md) Output Structure</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(FIGMA_MAKE_EXAMPLE, "figmamake")}
                      className={`h-[25px] px-[9px] rounded-[6px] border border-[#272730] bg-[#141418] text-[11.5px] cursor-pointer ${
                        copiedKey === "figmamake"
                          ? "text-[#facc15]"
                          : "text-[#d4d4d8]"
                      }`}
                    >
                      {copiedKey === "figmamake" ? "Copied" : "Copy sample"}
                    </button>
                  </div>
                  <pre className="m-0 px-4 py-3.5 overflow-x-auto font-mono text-[12.5px] leading-[1.6] text-[#e4e4e7]">
                    <code>{FIGMA_MAKE_EXAMPLE}</code>
                  </pre>
                </div>
              </section>

              <section id="components-index" className="flex flex-col gap-3.5">
                <h2 className={h2Cls}>Figma &amp; Figma Make Export Matrix</h2>
                <div className={codeCardCls}>
                  <table className="w-full border-collapse text-[13px]">
                    <thead>
                      <tr>
                        <th className={thCls}>Component</th>
                        <th className={thCls}>Figma Canvas Export</th>
                        <th className={thCls}>Figma Make Export</th>
                        <th className={thCls}>Playground</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className={`${tdCls} font-semibold`}>Silk Designs Card</td>
                        <td className={tdCls}>Editable SVG Elements</td>
                        <td className={tdCls}>HTML <code>.md</code></td>
                        <td className={tdCls}>
                          <Link href="/playground/silk-designs-card" className="text-[#facc15]">
                            <span className="inline-flex items-center gap-1">
                              <span>Open</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </td>
                      </tr>
                      <tr>
                        <td className={`${tdCls} font-semibold`}>Growth Poster</td>
                        <td className={tdCls}>High-res PNG</td>
                        <td className={tdCls}>HTML <code>.md</code></td>
                        <td className={tdCls}>
                          <Link href="/playground/growth-poster" className="text-[#facc15]">
                            <span className="inline-flex items-center gap-1">
                              <span>Open</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </td>
                      </tr>
                      <tr>
                        <td className={`${tdCls} font-semibold`}>Paper Burn</td>
                        <td className={tdCls}>Transparent PNG</td>
                        <td className={tdCls}>HTML <code>.md</code></td>
                        <td className={tdCls}>
                          <Link href="/playground/paper-burn" className="text-[#facc15]">
                            <span className="inline-flex items-center gap-1">
                              <span>Open</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </td>
                      </tr>
                      <tr>
                        <td className={`${tdCls} font-semibold`}>Pixel Prompt Button</td>
                        <td className={tdCls}>Editable SVG</td>
                        <td className={tdCls}>HTML <code>.md</code></td>
                        <td className={tdCls}>
                          <Link href="/playground/pixel-prompt-button" className="text-[#facc15]">
                            <span className="inline-flex items-center gap-1">
                              <span>Open</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </td>
                      </tr>
                      <tr>
                        <td className={`${tdCls} font-semibold`}>Heat Distortion</td>
                        <td className={tdCls}>High-res PNG</td>
                        <td className={tdCls}>HTML <code>.md</code></td>
                        <td className={tdCls}>
                          <Link href="/playground/heat-distortion" className="text-[#facc15]">
                            <span className="inline-flex items-center gap-1">
                              <span>Open</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </main>

        {/* RIGHT TOC */}
        <aside
          className="hidden xl:block px-[18px] py-7 sticky top-0 h-screen overflow-y-auto"
          aria-label="On this page"
        >
          <div className="text-[12px] font-semibold text-[#e4e4e7] mb-2.5">
            On this page
          </div>
          <nav className="flex flex-col border-l border-[#24242b]">
            {tocItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveToc(item.id)}
                className={`px-3.5 py-1.5 text-[12.5px] no-underline border-l-2 -ml-px transition-[color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-[2px] ${
                  activeToc === item.id
                    ? "text-[#facc15] font-medium border-[#facc15]"
                    : "text-[#8b8b97] border-transparent hover:text-[#e4e4e7]"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}
