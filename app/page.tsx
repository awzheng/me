/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import ThemeToggle from "./components/ThemeToggle";
import ShowMore from "./components/ShowMore";

const socials = [
  { label: "YouTube", href: "https://youtube.com/@awzheng" },
  { label: "GitHub", href: "https://github.com/awzheng" },
  { label: "X", href: "https://x.com/awzheng_" },
  { label: "LinkedIn", href: "https://linkedin.com/in/andrewzheng2007" },
  { label: "Email", href: "mailto:andrew.zheng1@uwaterloo.ca" },
];

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

// A phrase that previews a photo on hover/tap. Photos: public/images/memories/<img>.webp
// (240×240 square WebP, 2× the 120px frame). Nothing downloads until the phrase is hovered or tapped.
function Memory({ img, children }: { img: string; children: ReactNode }) {
  return (
    <button type="button" className="memory">
      {children}
      <span className="memory-frame" aria-hidden="true">
        <img src={`/images/memories/${img}.webp`} alt="" loading="lazy" decoding="async" width={120} height={120} />
      </span>
    </button>
  );
}

// ─── Chronicle ──────────────────────────────────────────────────────────────
// One line per entry, newest first: [date, sentence]. Add or remove lines freely.
const chronicle: [string, ReactNode][] = [
  ["2027.01", <>Moved to LA to build electric vehicles at <a href="https://harbingermotors.com/" {...ext}>Harbinger</a>.</>],
  ["2026.11", <>Built a <Memory img="2026.11">robotic arm</Memory> to help film my vlogs.</>],
  ["2026.09", <>Won Hack the North with <a href="https://devpost.com/software/house-bot" {...ext}>Git IRL Bot</a>.</>],
  ["2026.08", <>Let my friends try their <Memory img="2026.08">makeup on me</Memory> in London.</>],
  ["2026.07", <>Learned Therru&rsquo;s Song on piano (also featured in Royale High).</>],
  ["2026.05", <>Started my first software internship at <a href="https://miovision.com/" {...ext}>Miovision</a>.</>],
  ["2026.04", <>Made up my mind and <Memory img="2026.04">lost 20 pounds</Memory>.</>],
  ["2026.03", <>Built a Mac CPU core controller called <a href="https://allocate.awzheng.me/" {...ext}>Allocate</a>.</>],
  ["2026.02", <>Scratched my cornea and got saved by Waterloo&rsquo;s lovely optometry students.</>],
  ["2025.11", <>Cooked a Christmas-flavoured sweet & sour pork.</>],
  ["2025.10", <>Designed the recovery circuit board for <a href="https://www.waterloorocketry.com/" {...ext}>Waterloo Rocketry</a>&rsquo;s world record rocket.</>],
  ["2025.08", <>Visited <Memory img="2025.08">Nara deer park</Memory> in Japan.</>],
  ["2025.06", <>Saw <Memory img="2025.06">Stray Kids</Memory> in Toronto.</>],
  ["2025.05", <>Bought drinks for my friends at a Couche-Tard in Montreal.</>],
  ["2025.04", <>Won &ldquo;<Memory img="2025.04">best bromance</Memory>&rdquo; for senior yearbook.</>],
  ["2025.03", <>Met <Memory img="2025.03">Sam Does Arts</Memory> at rock climbing.</>],
  ["2024.12", <>Ate <Memory img="2024.12">twelve grapes under the table</Memory> to no avail.</>],
  ["2024.06", <>Got <Memory img="2024.06">a curiously short haircut</Memory> to prove I was locked in.</>],
  ["2024.04", <>Travelled to California for the first time and won <Memory img="2024.04">DECA worlds</Memory>.</>],
  ["2023.08", <>Kayaked on <Memory img="2023.08">Emerald Lake</Memory> in British Columbia.</>],
  ["2023.07", <>Met amazing people at <Memory img="2023.07">Shad McMaster</Memory>.</>],
  ["2023.06", <>Dressed up as Tate McRae for a high school presentation.</>],
  ["2022.12", <>Got disqualified from DECA.</>],
  ["2022.07", <>Lost my first (and last) 50/50.</>],
  ["2022.01", <>Won my first 50/50.</>],
  ["2021.10", <>Learned my favourite songs on the guitar.</>],
];

// Optional vlogs under a month. Thumbnails: 640px-wide WebP in public/images/vlogs/, e.g.
//   cwebp -q 80 -m 6 -resize 640 0 frame.png -o public/images/vlogs/week-1.webp
type Vlog = { title: string; href: string; image: string };
const vlogs: Record<string, Vlog[]> = {
  // "2027.01": [{ title: "Week 1 in Los Angeles", href: "https://youtube.com/...", image: "/images/vlogs/week-1.webp" }],
};

export default function Home() {
  return (
    <main className="wrap">
      <header>
        <div className="head">
          <h1 className="name">Andrew Zheng</h1>
          <ThemeToggle />
        </div>
        <p className="intro">
          I started Computer Engineering at {" "} {/* don't remove a space from this line. it messes up the formatting */}
          <a href="https://uwaterloo.ca/electrical-computer-engineering/" {...ext}>UWaterloo</a> in 2025.
          Soon, I'll move to California for a few months of work.
        </p>
        <nav className="socials" aria-label="Social links">
          {socials.map((s) => (
            <a key={s.label} href={s.href} {...ext}>
              {s.label}
            </a>
          ))}
        </nav>
      </header>

      <section>
        <h2>Chronicle</h2>
        <ol className="chronicle">
          {chronicle.map(([m, text], i) => (
            <li className="entry" key={`${m}-${i}`}>
              <time dateTime={m.replace(".", "-")}>{m}</time>
              <p>{text}</p>
              {vlogs[m]?.length > 0 && (
                <ul className="vlogs">
                  {vlogs[m].map((v) => (
                    <li className="vlog" key={v.title}>
                      <a href={v.href} {...ext} aria-label={v.title}>
                        <img src={v.image} alt="" loading="lazy" decoding="async" width={640} height={360} />
                        <span className="t" aria-hidden="true">{v.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
        {chronicle.length > 10 && <ShowMore />}
      </section>
    </main>
  );
}
