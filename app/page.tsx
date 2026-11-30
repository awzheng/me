import ThemeToggle from "./components/ThemeToggle";
import Lore, { type LoreItem } from "./components/Lore";
import { linkIn } from "./components/linkIn";

const socials = [
  // { label: "YouTube", href: "https://youtube.com/@awzheng" },
  { label: "GitHub", href: "https://github.com/awzheng" },
  // { label: "X", href: "https://x.com/awzheng_" },
  { label: "LinkedIn", href: "https://linkedin.com/in/andrewzheng2007" },
  { label: "Email", href: "mailto:andrew.zheng1@uwaterloo.ca" },
];

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

// ─── Lore ───────────────────────────────────────────────────────────────────
// Newest first. Each entry needs a photo: drop the original into public/images/memories/ named
// by its date (e.g. 2027.01.jpeg) and ask Claude to make the -100/-200 WebPs, or run
//   cwebp -q 78 -m 6 -sharp_yuv -resize 100 100 2027.01.jpeg -o 2027.01-100.webp   (crop to square first)
//   cwebp -q 78 -m 6 -sharp_yuv -resize 200 200 2027.01.jpeg -o 2027.01-200.webp
const lore: LoreItem[] = [
  { date: "2026.11", caption: <>built a robotic arm to film some cozy vlogs</> },
  { date: "2026.09", caption: <>won at hack the north with <a href="https://devpost.com/software/house-bot" {...ext}>git irl bot</a></> },
  { date: "2026.09", img: "2026.09-1", caption: <>also won jeff nguyen&rsquo;s heart</> },
  { date: "2026.08", caption: <>became my friends&rsquo; makeup experiment for an afternoon</> },
  { date: "2026.07", caption: <>born to dessert, forced to steakhouse</> },
  { date: "2026.05", caption: <>started my first software internship at <a href="https://miovision.com/" {...ext}>miovision</a></> },
  { date: "2026.04", caption: <>hussed away the winter insulation ᕦ(ò_óˇ)ᕤ</> },
  { date: "2026.03", caption: <>built <a href="https://allocate.awzheng.me/" {...ext}>allocate</a>, a cpu controller verified with rigorous testing</> },
  { date: "2025.10", caption: <>designed the recovery pcb for <a href="https://www.waterloorocketry.com/" {...ext}>waterloo rocketry</a>&rsquo;s world record rocket</> },
  { date: "2025.08", caption: <>visited nara deer park in japan &lt;3</> },
  { date: "2025.06", caption: <>saw stray kids since saja boys aren&#39;t real</> },
  { date: "2025.04", caption: <>voted best bromance for senior yearbook</> },
  { date: "2025.03", caption: <>sam does arts caught me staring at the climbing gym</> },
  { date: "2024.12", caption: <>ate 12 grapes under the table to no avail</> },
  { date: "2024.06", caption: <>got a questionably short haircut to prove i was locked in...</> },
  { date: "2024.04", caption: <>visited california for the first time and won deca worlds</> },
  { date: "2023.08", caption: <>kayaked on emerald lake in british columbia</> },
  { date: "2023.07", caption: <>camped with frogs and friends at shad mcmaster</> },
];

// No photo yet (move into the list above once they have one):
//   2027.01 Moved to LA to build electric vehicles at Harbinger.
//   2026.02 Scratched my cornea and got nursed by Waterloo’s optometry students.
//   2025.11 Cooked a Christmas-flavoured sweet & sour pork.
//   2025.05 Bought drinks for my friends at a Couche-Tard in Montreal.
//   2023.06 Dressed up as Tate McRae for a high school presentation.
//   2022.12 Got disqualified from DECA.
//   2022.07 Lost my last 50/50.
//   2022.01 Won my first 50/50.
//   2021.10 Learned my favourite songs on the guitar.

export default function Home() {
  return (
    <main className="wrap">
      <header>
        <div className="head">
          <h1 className="name">Andrew Zheng</h1>
          <ThemeToggle />
        </div>
        <p className="intro">
          I study Computer Engineering at {" "} {/* don't remove a space from this line. it messes up the formatting */}
          <a href="https://uwaterloo.ca/electrical-computer-engineering/" {...ext}>UWaterloo</a>,
          and soon I’ll get to call Southern California home for a few months.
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
        <h2>Lore</h2>
        <Lore items={lore.map((it) => ({ ...it, href: linkIn(it.caption) }))} />
      </section>
    </main>
  );
}
