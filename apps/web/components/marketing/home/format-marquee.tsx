/** Real paths, headers and MCP tool names every Edda site answers to. */
const FORMATS = [
  "/llms.txt",
  "/llms-full.txt",
  "/quickstart.md",
  "/.well-known/skills",
  "search_docs",
  "read_page",
  "get_site_overview",
  "read_skill",
  "navigate_page",
  "Accept: text/markdown",
  "docs.json",
  "MDX",
] as const;

const Track = ({ copy = false }: { copy?: boolean }) => (
  <ul className="hero-marquee-list" data-copy={copy ? "" : undefined}>
    {FORMATS.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

/**
 * A slow, pure-CSS marquee under the demo. Screen readers get one plain list;
 * the moving strip (two copies, for a seamless -50% loop) is hidden from them.
 * It pauses on hover and wraps statically under reduced motion.
 */
export const FormatMarquee = () => (
  <div className="container-landing mt-12 md:mt-16">
    <p className="sr-only" id="format-marquee-label">
      Built in on every Edda site
    </p>
    <ul aria-labelledby="format-marquee-label" className="sr-only">
      {FORMATS.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
    <div aria-hidden="true" className="hero-marquee mx-auto max-w-6xl">
      <div className="hero-marquee-track">
        <Track />
        <Track copy />
      </div>
    </div>
  </div>
);
