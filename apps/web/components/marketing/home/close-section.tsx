import { CtaClose } from "@/components/marketing/cta-close";
import { PrimaryCta } from "@/components/marketing/home/shared";
import { InstallCommand } from "@/components/marketing/install-command";

const INSTALL_COMMANDS = [
  {
    command: "npm i -g edda-docs\nedda login\nedda new docs\nedda push docs",
    label: "CLI",
  },
];

/** The closing ask and the CLI commands. */
export const CloseSection = () => (
  <CtaClose
    action={<PrimaryCta location="home_close" />}
    command={<InstallCommand commands={INSTALL_COMMANDS} />}
    description="Connect GitHub and every merge to main deploys. Or publish from your terminal with the CLI."
    section="cta-close"
    tail="on the next merge"
    title="Publish your docs"
  />
);
