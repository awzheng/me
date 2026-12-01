/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// img: photo file name when it differs from the date (e.g. a second photo in the same month: "2026.09-1")
// note: optional second line, shown under the photos for the same photo as the caption.
// href: the caption's first link, found on the server by linkIn() in page.tsx; the photo opens it.
export type LoreItem = { date: string; caption: ReactNode; note?: ReactNode; img?: string; href?: string };

// One caption line above a square photo grid, and an optional note line below it. Hovering, focusing or tapping a photo shows its
// caption; the caption stays on the last photo so links inside it can be clicked.
// On touch, the first tap on a linked photo only shows its caption; a second tap opens the link.
// Photos: public/images/memories/<img or date>-100.webp and -200.webp (1x / 2x).
export default function Lore({ items }: { items: LoreItem[] }) {
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const select = (i: number) => { activeRef.current = i; setActive(i); };
  // Set on touch pointerdown, before focus moves the caption: was this photo already showing?
  const touchOnActive = useRef<boolean | null>(null);
  // Regular (1x) screens load the 100px photos. Browsers don't re-pick srcset on pinch zoom, so
  // the first time the page is pinch-zoomed, fetch + decode every 200px photo in the background
  // and only then swap them in: no extra bytes unless someone zooms, and no flash when it swaps.
  const [sharp, setSharp] = useState(false);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv || window.devicePixelRatio >= 2) return; // Retina already gets 200px
    const onZoom = () => {
      if (vv.scale <= 1.05) return;
      vv.removeEventListener("resize", onZoom);
      Promise.all(items.map((it) => {
        const img = new Image();
        img.src = `/images/memories/${it.img ?? it.date}-200.webp`;
        return img.decode().catch(() => {});
      })).then(() => setSharp(true));
    };
    vv.addEventListener("resize", onZoom);
    return () => vv.removeEventListener("resize", onZoom);
  }, [items]);
  return (
    <>
      {/* Every caption sits in the same grid cell, so the line is as tall as the longest one
          and the photos below never shift when it changes. */}
      <div className="lore-caption">
        {items.map((it, i) => (
          <p key={it.img ?? it.date} aria-hidden={i !== active} className={i === active ? "on" : undefined}>
            <span>{it.caption}</span>
            <time dateTime={it.date.replace(".", "-")}>{it.date}</time>
          </p>
        ))}
      </div>
      <div className="lore-grid">
        {items.map((it, i) => {
          const src = `/images/memories/${it.img ?? it.date}`;
          const href = it.href;
          const tile = {
            className: "tile",
            "aria-current": i === active,
            // Touch fires pointerenter on every tap; let the tap itself decide instead.
            onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType !== "touch") select(i); },
            onPointerDown: (e: React.PointerEvent) => {
              touchOnActive.current = e.pointerType === "touch" ? activeRef.current === i : null;
            },
            onFocus: () => select(i),
          };
          const img = (
            <img
              src={`${src}-100.webp`}
              srcSet={sharp ? `${src}-200.webp` : `${src}-100.webp 1x, ${src}-200.webp 2x`}
              alt=""
              width={100}
              height={100}
              loading={i < 8 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()} // no "Open image in new tab" / "Save image"
            />
          );
          // Linked caption: the photo is a link opening in a new tab. Otherwise: static, selectable.
          return href ? (
            <a key={src} href={href} target="_blank" rel="noopener noreferrer" aria-label={it.date} {...tile}
              onClick={(e) => {
                if (touchOnActive.current === false) { e.preventDefault(); select(i); } // first tap: caption only
                touchOnActive.current = null;
              }}>
              {img}
            </a>
          ) : (
            <button key={src} type="button" aria-label={it.date} onClick={() => select(i)} {...tile}>
              {img}
            </button>
          );
        })}
      </div>
      {/* Notes: same stacking as the captions (row is as tall as the longest note, so nothing
          shifts), and they follow the same active photo. Left out entirely if no photo has one. */}
      {items.some((it) => it.note) && (
        <div className="lore-caption lore-note">
          {items.map((it, i) => (
            <p key={it.img ?? it.date} aria-hidden={i !== active} className={i === active ? "on" : undefined}>
              <span>{it.note}</span>
            </p>
          ))}
        </div>
      )}
    </>
  );
}
