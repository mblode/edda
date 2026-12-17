import { FileTextIcon } from "blode-icons-react";
import Link from "next/link";

import { siteConfig } from "@/lib/config";
import { PRODUCT_ONE_LINER, platformUrl } from "@/lib/marketing-site";
import { cn } from "@/lib/utils";

const renderLink = ({
  label,
  href,
  external,
}: {
  label: string;
  href: string;
  external?: boolean;
}) =>
  external ? (
    <a
      className="footer-link"
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      {label}
    </a>
  ) : (
    <Link className="footer-link" href={href}>
      {label}
    </Link>
  );

const landingHref = (href: string) =>
  ({
    "/about": platformUrl("/about"),
    "/pricing": "#pricing",
    "/docs-as-code": "#how-it-works",
    "/compare/mintlify": "#faq",
  })[href] ?? href;
const retiredLandingPaths = new Set([
  "/blog",
  "/changelog",
  "/free-online-llms-txt-resources",
]);

export const SiteFooter = ({
  staticLanding = false,
}: {
  staticLanding?: boolean;
}) => (
  <footer className={cn(!staticLanding && "border-border border-t")}>
    <div
      className={cn(
        staticLanding
          ? "container-landing pt-16 md:pt-24"
          : "container pt-16 md:pt-20",
        "pb-10 md:pb-12"
      )}
    >
      <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-12">
        <div className="col-span-2 md:col-span-4">
          <a
            aria-label="Edda home"
            className="inline-flex items-center gap-2 rounded-md font-semibold text-[16px] tracking-[-0.02em] outline-none transition-opacity hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ring"
            href={siteConfig.links.marketing}
          >
            <FileTextIcon aria-hidden="true" className="size-[18px]" />
            Edda
          </a>
          <p className="mt-4 max-w-[17rem] text-[14px] text-muted-foreground leading-[1.55] tracking-[-0.005em]">
            {PRODUCT_ONE_LINER}
          </p>
        </div>

        {siteConfig.footerNav.map((group) => (
          <div className="md:col-span-2" key={group.label}>
            <h3 className="mb-3 font-mono text-[11px] text-foreground/60 uppercase leading-8 tracking-[0.08em]">
              {group.label}
            </h3>
            <ul className="flex flex-col">
              {group.links
                .filter(
                  (link) =>
                    !staticLanding || !retiredLandingPaths.has(link.href)
                )
                .map((link) => (
                  <li key={link.label}>
                    {renderLink(
                      staticLanding
                        ? { ...link, href: landingHref(link.href) }
                        : link
                    )}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>

      {/*
        blode.md is its own domain, not one of the zones proxied under
        blode.co, so both of these are genuine cross-origin links: new tab,
        and rel="noopener noreferrer".
      */}
      <div className="mt-16 flex flex-wrap items-center gap-2 border-border border-t pt-6 text-[13px] text-muted-foreground leading-5 md:mt-20">
        <span>Crafted by</span>
        <a
          className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
          href="https://blode.co"
          rel={staticLanding ? "author" : "noopener noreferrer author"}
          target={staticLanding ? undefined : "_blank"}
        >
          {/* oxlint-disable-next-line no-img-element -- self-hosted 20px avatar, plain img avoids next/image overhead */}
          <img
            alt=""
            className="rounded-full"
            height={20}
            loading="lazy"
            src="/avatar-sm.png"
            width={20}
          />
          <span>Matthew Blode</span>
        </a>
      </div>
    </div>
  </footer>
);
