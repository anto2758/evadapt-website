import Link from "next/link";

const PRODUCT = [
  { href: "/simulations", label: "Simulations" },
  { href: "/world-models", label: "World models" },
  { href: "/safety", label: "Safety" },
] as const;

const COMPANY = [
  { href: "/#apply", label: "Careers" },
  { href: "mailto:hello@evadapt.com", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

/**
 * Usual business footer — company mark, short blurb, product + company links.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer
      id="footer"
      className="relative z-[3] border-t border-[#d8e0ea]/80 bg-[#eef2f7]/55 px-6 pb-10 pt-14 sm:px-10 lg:px-16"
    >
      <div className="mx-auto grid max-w-[1100px] gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <Link href="/" className="inline-flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/evadapt-logo.png"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 object-contain"
            />
            <span className="text-[14px] font-semibold tracking-[-0.02em] text-[#242421]">
              Evadapt
            </span>
          </Link>
          <p className="m-0 max-w-[32ch] text-[13px] leading-relaxed tracking-[-0.01em] text-[#5a6b7d]">
            Adaptive control for living processes — synthetic worlds, world models,
            and safer runs.
          </p>
          <p className="m-0 text-[12px] text-[#7a8a9c]">
            Copenhagen · hello@evadapt.com
          </p>
        </div>

        <div>
          <p className="m-0 mb-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#7a8a9c]">
            Product
          </p>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {PRODUCT.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[14px] tracking-[-0.01em] text-[#2a3442] transition-colors hover:text-black"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="m-0 mb-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#7a8a9c]">
            Company
          </p>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {COMPANY.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[14px] tracking-[-0.01em] text-[#2a3442] transition-colors hover:text-black"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-[1100px] flex-col gap-2 border-t border-[#d8e0ea]/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="m-0 text-[12px] text-[#7a8a9c]">
          © {year} Evadapt. All rights reserved.
        </p>
        <p className="m-0 text-[12px] text-[#7a8a9c]">
          Built for operators who stay with the plant.
        </p>
      </div>
    </footer>
  );
}
