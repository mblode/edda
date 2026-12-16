import type { CSSProperties, ReactNode } from "react";

import { LandingHeader } from "@/components/ui/landing-header";
import { MarketingHeader } from "@/components/ui/marketing-header";
import { SiteFooter } from "@/components/ui/site-footer";
import { cn } from "@/lib/utils";

const landingTheme = {
  "--primary": "#EFEE77",
  "--primary-foreground": "#000000",
  "--ring": "#EFEE77",
  "--selection": "#EFEE77",
  "--selection-foreground": "#000000",
} as CSSProperties;

interface MarketingShellProps {
  children: ReactNode;
  staticLanding?: boolean;
}

export const MarketingShell = ({
  children,
  staticLanding = false,
}: MarketingShellProps) => (
  <div
    className={cn(
      "min-h-screen bg-background text-foreground",
      staticLanding && "landing-theme"
    )}
    style={landingTheme}
  >
    <a
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      href="#main"
    >
      Skip to content
    </a>
    {staticLanding ? <LandingHeader /> : <MarketingHeader />}
    <main className="scroll-mt-24" id="main">
      {children}
    </main>
    <SiteFooter staticLanding={staticLanding} />
  </div>
);
