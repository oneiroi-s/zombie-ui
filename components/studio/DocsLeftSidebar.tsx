"use client";

import * as React from "react";
import Link from "next/link";
import { Mail } from "lucide-react";

export const SIDEBAR_COMPONENTS: ReadonlyArray<{
  href: string;
  label: string;
  isNew?: boolean;
}> = [
  { href: "/playground/card-reveal", label: "Card Reveal", isNew: true },
  { href: "/playground/silk-designs-card", label: "Silk Designs Card", isNew: true },
  { href: "/playground/growth-poster", label: "Growth Poster", isNew: true },
  { href: "/playground/paper-burn", label: "Paper Burn" },
  { href: "/playground/pixel-prompt-button", label: "Pixel Prompt Button" },
  { href: "/playground/heat-distortion", label: "Heat Distortion" },
];

export function DocsLeftSidebar({ activeHref }: { activeHref: string }) {
  const [sidebarQuery, setSidebarQuery] = React.useState("");
  const isDocsRoute = activeHref.startsWith("/docs");
  const [getStartedOpen, setGetStartedOpen] = React.useState<boolean>(true);
  const [componentsOpen, setComponentsOpen] = React.useState<boolean>(true);
  const [docsOpen, setDocsOpen] = React.useState<boolean>(isDocsRoute);

  React.useEffect(() => {
    if (isDocsRoute) {
      setDocsOpen(true);
    }
  }, [isDocsRoute]);

  const filteredComponents = SIDEBAR_COMPONENTS.filter((c) =>
    c.label.toLowerCase().includes(sidebarQuery.trim().toLowerCase())
  );

  const installHref =
    activeHref === "/introduction" ? "/docs/react#installation" : "#installation";
  const usageHref =
    activeHref === "/introduction" ? "/docs/react#usage" : "#usage";

  const navItemCls = (active: boolean) =>
    `flex items-center justify-between gap-2 px-2.5 py-[7px] rounded-[7px] text-[13px] font-medium no-underline transition-[background-color,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-[2px] ${
      active
        ? "bg-[#18181d] text-white"
        : "text-[#a1a1aa] hover:bg-[#141418] hover:text-[#f4f4f5]"
    }`;

  const sectionBtnCls =
    "w-full flex items-center justify-between px-2.5 mb-1.5 border-0 bg-transparent cursor-pointer text-left text-[10.5px] font-semibold tracking-[0.08em] uppercase text-[#71717a]";

  return (
    <aside
      className="border-b md:border-b-0 md:border-r border-[#1e1e24] px-3 pt-4 pb-8 md:sticky md:top-0 md:h-screen overflow-y-auto flex flex-col gap-[18px] bg-[#09090b]"
      aria-label="Site navigation"
    >
      <div className="px-1">
        <Link
          href="/"
          className="inline-flex items-center gap-[9px] no-underline text-[#f4f4f5] mb-3.5"
        >
          <img
            src="/logo.jpg"
            alt="Zombie UI logo"
            width={36}
            height={36}
            className="w-9 h-9 rounded-[8px] object-cover block bg-white [image-rendering:pixelated] border border-[#262634]"
          />
          <span className="text-[14px] font-semibold tracking-[-0.01em]">
            Zombie UI
          </span>
        </Link>

        <div className="relative">
          <input
            type="search"
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            placeholder="Filter pages"
            aria-label="Filter component pages"
            className="w-full h-8 pl-[30px] pr-2.5 rounded-[8px] border border-[#24242b] bg-[#121216] text-[#e4e4e7] text-[12.5px] outline-none focus:border-[#32323c]"
          />
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#71717a] pointer-events-none"
          >
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.4" />
            <path
              d="M10.5 10.5L14 14"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setGetStartedOpen((prev) => !prev)}
          aria-expanded={getStartedOpen}
          className={sectionBtnCls}
        >
          <span>Get Started</span>
          <svg
            width="11"
            height="11"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={`text-[#71717a] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              getStartedOpen ? "rotate-0" : "-rotate-90"
            }`}
          >
            <path
              d="M4 6L8 10L12 6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {getStartedOpen && (
          <div className="flex flex-col gap-[2px]">
            <Link
              href="/introduction"
              className={navItemCls(activeHref === "/introduction")}
            >
              <span>Introduction</span>
            </Link>

            <div>
              <button
                type="button"
                onClick={() => setDocsOpen((prev) => !prev)}
                aria-expanded={docsOpen}
                className={`w-full border-0 bg-transparent cursor-pointer text-left ${navItemCls(
                  isDocsRoute && !docsOpen
                )}`}
              >
                <span>Documentation</span>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  className={`text-[#71717a] shrink-0 transition-transform duration-150 ${
                    docsOpen ? "rotate-180" : "rotate-0"
                  }`}
                >
                  <path
                    d="M4 6L8 10L12 6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              {docsOpen && (
                <div className="flex flex-col gap-[2px] ml-3 pl-2.5 border-l border-[#24242b] mt-[2px] mb-1">
                  <Link
                    href="/docs/react"
                    className={`${navItemCls(
                      activeHref === "/docs/react" || activeHref === "/docs"
                    )} !text-[12.5px] !py-1.5`}
                  >
                    <span>React</span>
                  </Link>
                  <Link
                    href="/docs/figma-make"
                    className={`${navItemCls(
                      activeHref === "/docs/figma-make"
                    )} !text-[12.5px] !py-1.5`}
                  >
                    <span>Figma Make</span>
                  </Link>
                </div>
              )}
            </div>

            <a href={installHref} className={navItemCls(false)}>
              <span>Installation</span>
            </a>
            <a href={usageHref} className={navItemCls(false)}>
              <span>Usage</span>
            </a>
            <a
              href="https://github.com/oneiroi-s/zombie-ui"
              target="_blank"
              rel="noopener noreferrer"
              data-track="github_click"
              data-track-label="GitHub"
              className={navItemCls(false)}
            >
              <span>GitHub</span>
            </a>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("zombieui:open-newsletter"),
                )
              }
              data-track="newsletter_header_click"
              data-track-label="Newsletter"
              className={`${navItemCls(false)} w-full text-left border-0 bg-transparent cursor-pointer`}
            >
              <span className="inline-flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#facc15]" aria-hidden="true" />
                <span>Newsletter</span>
              </span>
            </button>
          </div>
        )}
      </div>

      <div>
        <button
          type="button"
          onClick={() => setComponentsOpen((prev) => !prev)}
          aria-expanded={componentsOpen}
          className={sectionBtnCls}
        >
          <span>Components</span>
          <svg
            width="11"
            height="11"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={`text-[#71717a] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              componentsOpen ? "rotate-0" : "-rotate-90"
            }`}
          >
            <path
              d="M4 6L8 10L12 6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {componentsOpen && (
          <nav className="flex flex-col gap-[2px]">
            {filteredComponents.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={navItemCls(activeHref === item.href)}
              >
                <span>{item.label}</span>
                {item.isNew && (
                  <span className="text-[10.5px] font-semibold px-[7px] py-[1px] rounded-full bg-[rgba(250,204,21,0.16)] text-[#facc15] border border-[rgba(250,204,21,0.32)]">
                    New
                  </span>
                )}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </aside>
  );
}
