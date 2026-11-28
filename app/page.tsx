/* eslint-disable @next/next/no-img-element */
import ThemeToggle from "./components/ThemeToggle";

const socials = [
  { label: "X", href: "https://x.com/awzheng_" },
  // { label: "YouTube", href: "https://youtube.com/@awzheng" },
  { label: "LinkedIn", href: "https://linkedin.com/in/andrewzheng2007" },
  { label: "GitHub", href: "https://github.com/awzheng" },
  { label: "Email", href: "mailto:andrew.zheng1@uwaterloo.ca" },
];

type Vlog = { title: string; href: string; image: string };
type Chapter = { numeral: string; title: string; place: string; href: string; vlogs?: Vlog[] };

// Each role is a chapter, newest first. Vlogs belong to the chapter they were filmed in.
// Thumbnails: 640px-wide WebP in public/images/vlogs/, e.g.
//   cwebp -q 80 -m 6 -resize 640 0 frame.png -o public/images/vlogs/week-1.webp
const chapters: Chapter[] = [
  {
    numeral: "II", title: "Harbinger", place: "Los Angeles, USA", href: "https://harbingermotors.com/",
    // PLACEHOLDERS (commented out to preview the shipped look):
    // vlogs: [
    // { title: "Week 1 in Los Angeles", href: "#", image: "/images/vlogs/sample-1.webp" },
    // { title: "Harbinger shop floor", href: "#", image: "/images/vlogs/sample-2.webp" },
    // { title: "Driving up the PCH", href: "#", image: "/images/vlogs/sample-3.webp" },
    // { title: "Late night builds", href: "#", image: "/images/vlogs/sample-4.webp" },
    // ],
  },
  { numeral: "I", title: "Miovision", place: "Waterloo, Canada", href: "https://miovision.com/" },
  { numeral: "Ø", title: "Waterloo Rocketry", place: "Waterloo, Canada", href: "https://www.waterloorocketry.com/" },
];

// Side projects between chapters
const interludes = [
  { title: "Git IRL Bot", description: "Winner, Hack the North 2026", href: "https://devpost.com/software/house-bot" },
  { title: "Allocate", description: "macOS CPU Fleet Controller", href: "https://allocate.awzheng.me/" },
];

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function Home() {
  return (
    <main className="wrap">
      <header>
        <div className="head">
          <h1 className="name">Andrew Zheng</h1>
          <ThemeToggle />
        </div>
        <p className="intro">
          I study Computer Engineering at the{" "}
          <a href="https://uwaterloo.ca/electrical-computer-engineering/" {...ext}>University of Waterloo</a>. In
          January, I&rsquo;m moving to Los Angeles to build systems software at{" "}
          <a href="https://harbingermotors.com/" {...ext}>Harbinger</a>.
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
        <h2>Archive</h2>
        {chapters.map((c) => (
          <div className="chapter" key={c.title}>
            <div className="row">
              <span className="num" aria-hidden="true">{c.numeral}</span>
              <a className="title" href={c.href} {...ext}>{c.title}</a>
              <span className="meta">{c.place}</span>
            </div>
            {c.vlogs && c.vlogs.length > 0 && (
              <ul className="vlogs">
                {c.vlogs.map((v) => (
                  <li className="vlog" key={v.title}>
                    <a href={v.href} {...ext} aria-label={v.title}>
                      <img src={v.image} alt="" loading="lazy" decoding="async" width={640} height={360} />
                      <span className="t" aria-hidden="true">{v.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}

        <div className="interludes">
          {interludes.map((p) => (
            <div className="row" key={p.title}>
              <a className="title" href={p.href} {...ext}>{p.title}</a>
              <span className="meta">{p.description}</span>
            </div>
          ))}
        </div>
      </section>

    </main>
  );
}
