import { FileTextIcon, MenuIcon } from "blode-icons-react";

import { siteConfig } from "@/lib/config";
import { platformUrl } from "@/lib/marketing-site";

const links = [
  { href: "/docs", label: "Docs" },
  { href: "#pricing", label: "Pricing" },
  { href: platformUrl("/about"), label: "About" },
  { href: siteConfig.links.github, label: "GitHub" },
];

const ACCOUNT_HREF = "https://blode.md/oauth/consent";

const navLink =
  "inline-flex h-8 items-center rounded-full px-3 font-medium text-[13.5px] text-foreground/65 tracking-[-0.005em] outline-none transition-colors duration-150 hover:bg-foreground/[0.045] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

/**
 * /edda serves HTML without React hydration, so every control is native:
 * the mobile menu is a `<details>` disclosure. The bar is frosted by default;
 * landing.js sets `data-scrolled` so it clears at the very top of the page
 * (the `landing-header` rules in globals.css).
 */
export const LandingHeader = () => (
  <header
    className="landing-header fixed inset-x-0 top-0 z-40"
    data-landing-header
    suppressHydrationWarning
  >
    <div className="container-landing relative flex h-(--header-height) items-center justify-between gap-4">
      <a
        aria-label="Edda home"
        className="-ml-1 flex min-h-11 items-center gap-2 rounded-md px-1 font-semibold text-[16px] tracking-[-0.02em] outline-none focus-visible:ring-2 focus-visible:ring-ring"
        href={siteConfig.links.marketing}
      >
        <FileTextIcon aria-hidden="true" className="size-[18px]" />
        Edda
      </a>
      <nav
        aria-label="Primary"
        className="-translate-x-1/2 absolute left-1/2 hidden items-center gap-0.5 md:flex"
      >
        {links.map((link) => (
          <a className={navLink} href={link.href} key={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-1.5">
        <a className={`${navLink} hidden sm:inline-flex`} href={ACCOUNT_HREF}>
          Log in
        </a>
        <a
          className="relative inline-flex h-9 items-center rounded-full bg-foreground px-4 font-medium text-[13.5px] text-background tracking-[-0.005em] shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.12),0_4px_10px_-4px_rgb(0_0_0/0.25)] outline-none transition-[opacity,transform] duration-150 after:absolute after:-inset-y-1 after:inset-x-0 hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] dark:shadow-[inset_0_-1px_0_rgb(0_0_0/0.12)]"
          data-cta-location="header"
          href={ACCOUNT_HREF}
        >
          Sign up
        </a>
        <details className="group md:hidden">
          <summary className="-mr-2 flex size-11 list-none items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            <MenuIcon aria-hidden="true" className="size-5" />
            <span className="sr-only">Menu</span>
          </summary>
          <nav
            aria-label="Mobile"
            className="absolute inset-x-0 top-full flex flex-col border-border border-b bg-background px-4 pt-2 pb-6 shadow-[0_24px_32px_-24px_rgb(0_0_0/0.18)]"
          >
            {links.map((link) => (
              <a
                className="flex min-h-12 items-center border-border border-b font-medium text-[19px] tracking-[-0.02em] outline-none focus-visible:ring-2 focus-visible:ring-ring"
                href={link.href}
                key={link.href}
              >
                {link.label}
              </a>
            ))}
            <a
              className="flex min-h-12 items-center font-medium text-[19px] tracking-[-0.02em] outline-none focus-visible:ring-2 focus-visible:ring-ring"
              href={ACCOUNT_HREF}
            >
              Log in
            </a>
          </nav>
        </details>
      </div>
    </div>
  </header>
);
