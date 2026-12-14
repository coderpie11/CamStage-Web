"use client";
import { ArrowUpRight, Download, Menu, Moon, Sun, X } from "lucide-react";
import Image from "next/image";
import { useState, useRef } from "react";
import { product as p, sections } from "@/content/product";

export function GitHub() {
  return (
    <svg
      aria-hidden
      width="20"
      height="20"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.17c-3.22.7-3.9-1.37-3.9-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.78 1.2 1.78 1.2 1.04 1.78 2.72 1.27 3.39.97.11-.75.4-1.27.73-1.56-2.57-.29-5.28-1.29-5.28-5.73 0-1.27.46-2.3 1.2-3.11-.12-.29-.52-1.47.12-3.07 0 0 .98-.31 3.19 1.19a11 11 0 0 1 5.8 0c2.21-1.5 3.18-1.19 3.18-1.19.64 1.6.24 2.78.12 3.07.75.81 1.2 1.84 1.2 3.11 0 4.45-2.71 5.43-5.29 5.72.42.36.79 1.07.79 2.16v3.18c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z" />
    </svg>
  );
}
function switchTheme() {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  try {
    localStorage.theme = root.dataset.theme;
  } catch {}
}
export function Navigation() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          menu.current?.focus();
        }
      }}
    >
      <nav aria-label="Main" className="flex items-center justify-between">
        <a
          className="brand flex items-center"
          href="#top"
          onClick={() => setOpen(false)}
        >
          <Image src={p.logo} alt="" width={40} height={40} />
          {p.name}
          <small>v{p.versionName}</small>
        </a>
        <div
          id="links"
          className={open ? "links open" : "links"}
          onClick={() => setOpen(false)}
        >
          {Object.entries(sections).map(([key, label]) => (
            <a key={key} href={"#" + key}>
              {label}
            </a>
          ))}
          <a className="portfolio" href={p.portfolio}>
            coderpie.tech <ArrowUpRight size={14} />
          </a>
        </div>
        <div className="tools flex items-center">
          <button
            onClick={switchTheme}
            aria-label="Toggle light and dark themes"
          >
            <Sun size={19} />
            <Moon size={19} />
          </button>
          <a href={p.repo} aria-label="GitHub repository">
            <GitHub />
          </a>
          <a href={p.apk} className="quick" aria-label="Download APK">
            <Download size={16} /> APK
          </a>
          <button
            ref={menu}
            className="menu"
            aria-label="Navigation menu"
            aria-controls="links"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>
    </header>
  );
}
