import Image from "next/image";
import { Stat } from "@/components/ui/Stat";
import { clients, type Client } from "@/content/clients";
import { stats } from "@/content/stats";

/**
 * Seconds a logo takes to cross the screen. The duration is set per row from
 * the number of logos, so the pace stays the same if logos are added.
 */
const SECONDS_PER_LOGO = 4;

/**
 * One row of the marquee.
 *
 * The list is rendered twice. The first copy is the real one (listitems with
 * alt text); the second only exists so the loop has no visible seam, so it is
 * hidden from assistive technology and its images have empty alt text. The CSS
 * lives in globals.css (".ab-marquee") and does everything: it moves the
 * tracks, pauses on hover, and under reduced motion drops the animation, hides
 * the copy and lets the logos wrap into a static grid. No JavaScript, so this
 * stays a server component.
 */
function MarqueeRow({ items, reverse = false }: { items: readonly Client[]; reverse?: boolean }) {
  const style = { animationDuration: `${Math.round(items.length * SECONDS_PER_LOGO)}s` };
  const direction = reverse ? "ab-marquee-reverse" : "";

  const track = (hidden: boolean) => (
    <ul
      className={`ab-marquee-track ${direction} ${hidden ? "ab-marquee-copy" : ""}`}
      style={style}
      aria-hidden={hidden || undefined}
    >
      {items.map((client) => (
        <li
          key={client.logo}
          className="flex h-20 w-36 shrink-0 items-center justify-center border border-ab-chill bg-ab-white px-4 sm:h-24 sm:w-44 sm:px-5"
        >
          <Image
            src={client.logo}
            alt={hidden ? "" : client.name}
            width={160}
            height={64}
            // The files are already sized for this slot, so Next's optimiser
            // would only re-encode them. Eager, because logos that are scrolled
            // out of view and loaded lazily would pop in as the row moves.
            unoptimized
            loading="eager"
            className="h-auto max-h-12 w-auto max-w-[6.5rem] object-contain sm:max-h-14 sm:max-w-[8rem]"
          />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="ab-marquee">
      {track(false)}
      {track(true)}
    </div>
  );
}

/**
 * Client wall.
 *
 * The verified customer count, then the logos the client supplied, as two
 * counter-rotating rows. They are a selection, and are captioned as one: the
 * figure is "300+ customers", not forty-seven.
 *
 * The country figure is deliberately absent. It is marked unverified in
 * stats.ts, and "5+ countries" sitting beside "300+ customers" reads badly —
 * the asymmetry undercuts the claim rather than supporting it.
 */
export function ClientWall() {
  // Alternate logos between the rows so each mixes big names and small ones.
  const rowOne = clients.filter((_, i) => i % 2 === 0);
  const rowTwo = clients.filter((_, i) => i % 2 === 1);

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-wrap items-end gap-16">
        <Stat entry={stats.customersServed} label="Customers served" />
        <p className="measure-ab text-[1.25rem] leading-[1.5] text-ab-ink-60">
          300+ customers across India and export markets, supplied from Pune since 2016.
        </p>
      </div>

      {clients.length > 0 ? (
        <section aria-labelledby="client-logos-heading" className="flex flex-col gap-5">
          <h2 id="client-logos-heading" className="mono-ab text-ab-ink-60">
            A selection of the dairies we supply
          </h2>
          <div className="flex flex-col gap-4">
            <MarqueeRow items={rowOne} />
            <MarqueeRow items={rowTwo} reverse />
          </div>
        </section>
      ) : null}
    </div>
  );
}
