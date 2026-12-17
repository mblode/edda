"use client";

import { FileTextIcon } from "blode-icons-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { LoginLink } from "@/components/ui/login-link";
import { MorphIcon } from "@/components/ui/morph-icon";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SignupLink } from "@/components/ui/signup-link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { siteConfig } from "@/lib/config";

const navLinks = [
  { href: "/docs", label: "Docs" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
  { external: true, href: siteConfig.links.github, label: "GitHub" },
];

export const MarketingHeader = () => {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-foreground/8 border-b bg-background/80 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-background/70">
      <div className="container relative flex h-(--header-height) items-center justify-between gap-4">
        <a
          aria-label="Edda home"
          className="-ml-1 flex min-h-11 items-center gap-1.5 rounded-md px-1 font-semibold text-[15px] tracking-tight outline-none transition-opacity hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ring"
          href={siteConfig.links.marketing}
        >
          <FileTextIcon aria-hidden="true" className="size-4" />
          Edda
        </a>
        <nav
          aria-label="Primary"
          className="-translate-x-1/2 absolute left-1/2 hidden items-center gap-1 md:flex"
        >
          {navLinks.map((link) =>
            link.external ? (
              <a
                aria-label={`${link.label} (opens in new tab)`}
                className="rounded-full px-3 py-1.5 text-[13px] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                href={link.href}
                key={link.href}
                rel="noopener noreferrer"
                target="_blank"
              >
                {link.label}
              </a>
            ) : (
              <Link
                className="rounded-full px-3 py-1.5 text-[13px] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                href={link.href}
                key={link.href}
              >
                {link.label}
              </Link>
            )
          )}
        </nav>
        <nav aria-label="Account" className="flex items-center gap-1">
          <LoginLink
            className="hidden rounded-full px-3 py-1.5 text-[13px] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
            location="header_desktop"
          >
            Log in
          </LoginLink>
          <SignupLink
            className="relative inline-flex h-8 items-center rounded-full bg-foreground px-4 font-medium text-[13px] text-background outline-none transition-opacity after:absolute after:-inset-y-1.5 after:inset-x-0 hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            location="header_desktop"
          >
            Sign up
          </SignupLink>
          <Sheet onOpenChange={setOpen} open={open}>
            <SheetTrigger asChild>
              <Button
                aria-label="Toggle menu"
                className="-mr-2 ml-1 size-11 rounded-full md:hidden"
                size="icon"
                variant="ghost"
              >
                <MorphIcon icon={open ? "cross" : "menu"} size={16} />
              </Button>
            </SheetTrigger>
            <SheetContent className="flex flex-col gap-6" side="right">
              <SheetHeader>
                <SheetTitle className="text-base">Menu</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-4">
                <SheetClose asChild>
                  <SignupLink
                    className="mb-2 inline-flex h-10 items-center justify-center rounded-full bg-foreground px-4 font-medium text-background text-sm transition-opacity hover:opacity-90"
                    location="header_mobile"
                  >
                    Sign up
                  </SignupLink>
                </SheetClose>
                {navLinks.map((link) => (
                  <SheetClose asChild key={link.href}>
                    {link.external ? (
                      <a
                        aria-label={`${link.label} (opens in new tab)`}
                        className="rounded-md px-2 py-2 text-lg font-medium transition-colors hover:bg-muted"
                        href={link.href}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        className="rounded-md px-2 py-2 text-lg font-medium transition-colors hover:bg-muted"
                        href={link.href}
                      >
                        {link.label}
                      </Link>
                    )}
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <LoginLink
                    className="rounded-md px-2 py-2 text-lg font-medium transition-colors hover:bg-muted sm:hidden"
                    location="header_mobile"
                  >
                    Log in
                  </LoginLink>
                </SheetClose>
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-border px-4 py-4">
                <span className="text-muted-foreground text-sm">Theme</span>
                <ThemeToggle />
              </div>
            </SheetContent>
          </Sheet>
        </nav>
      </div>
    </header>
  );
};
