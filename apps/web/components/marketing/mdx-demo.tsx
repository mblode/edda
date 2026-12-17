import { DEMO_HTML, DEMO_MARKDOWN, DEMO_SOURCE } from "@/lib/mdx-demo";

/**
 * Pane header: a mono caps tag for what the pane is, then where it lives. The
 * `{" "}` keeps the label's accessible name "MDX docs/quickstart.mdx" rather
 * than one word.
 */
const PaneTitle = ({ name, path }: { name: string; path: string }) => (
  <>
    <span className="hero-pane-tag">{name}</span>{" "}
    <span className="truncate font-mono text-[12px] text-muted-foreground">
      {path}
    </span>
  </>
);

const paneHeader =
  "flex h-10 shrink-0 items-center gap-2.5 border-border border-b px-4 md:px-5";

/**
 * The signature moment: edit MDX on the left, see the published HTML and the
 * agent Markdown on the right, framed as an app window. Server-rendered with
 * the example's real output; `public/landing.js` makes the editor live.
 *
 * The preview renders MDX `#` to `###` as h3 to h5, so the demo carries its own
 * visually hidden h2. Without it the outline jumps from the hero h1 to h3.
 *
 * `landing.js` runs before hydration and flips `data-ready`, `data-error`,
 * `hidden` and `readOnly`, so those elements suppress the hydration warning.
 */
export const MdxDemo = () => (
  <div className="container-landing" data-mdx-demo suppressHydrationWarning>
    <h2 className="sr-only">Live example: MDX in, HTML and Markdown out</h2>
    <div className="window mx-auto max-w-6xl text-left">
      <div
        aria-hidden="true"
        className="hero-chrome grid h-10 grid-cols-[1fr_auto_1fr] items-center border-border border-b px-4"
      >
        <span className="flex gap-1.5">
          <span className="hero-chrome-dot" />
          <span className="hero-chrome-dot" />
          <span className="hero-chrome-dot" />
        </span>
        <span className="font-mono text-[12px] text-muted-foreground tracking-tight">
          acme.blode.md
        </span>
        <span className="hero-live justify-self-end">Live preview</span>
      </div>
      <div className="hero-window-body grid lg:grid-cols-2">
        <div className="hero-editor flex min-h-0 min-w-0 flex-col border-border border-b lg:border-r lg:border-b-0">
          <div className={`${paneHeader} justify-between`}>
            <label
              className="flex min-w-0 items-center gap-2.5"
              htmlFor="mdx-demo-input"
            >
              <PaneTitle name="MDX" path="docs/quickstart.mdx" />
            </label>
            <button
              className="-mr-2 inline-flex h-8 shrink-0 items-center rounded-md px-2 text-[12px] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-10"
              data-mdx-reset
              hidden
              suppressHydrationWarning
              type="button"
            >
              Reset example
            </button>
          </div>
          <textarea
            aria-describedby="mdx-demo-status"
            autoCapitalize="off"
            autoComplete="off"
            className="min-h-[28.5rem] w-full flex-1 resize-none bg-transparent p-4 font-mono [font-variant-ligatures:none] text-base leading-6 caret-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:p-5 md:text-[13px] lg:min-h-0"
            data-mdx-input
            defaultValue={DEMO_SOURCE}
            id="mdx-demo-input"
            maxLength={4000}
            readOnly
            spellCheck={false}
            suppressHydrationWarning
          />
        </div>
        <div className="hero-outputs flex min-h-0 min-w-0 flex-col">
          <section
            aria-label="HTML out: the published page"
            className="hero-page flex min-h-0 flex-col border-border border-b"
          >
            <div className={paneHeader}>
              <PaneTitle name="Page" path="acme.blode.md/quickstart" />
            </div>
            <div
              className="mdx-demo-preview hero-scroll min-h-0 flex-1 p-5 md:px-6"
              data-mdx-preview
              // oxlint-disable-next-line no-danger -- fixed example, output of the escaping renderer in public/landing.js
              dangerouslySetInnerHTML={{ __html: DEMO_HTML }}
            />
          </section>
          <section
            aria-label="Markdown out: what agents fetch"
            className="hero-md flex min-h-0 flex-1 flex-col"
          >
            <div className={paneHeader}>
              <PaneTitle name="Markdown" path="acme.blode.md/quickstart.md" />
            </div>
            <pre
              className="hero-scroll hero-fade min-h-0 flex-1 whitespace-pre-wrap break-words p-4 pb-12 font-mono text-[12.5px] text-muted-foreground leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:p-5 md:pb-12"
              data-mdx-output
              // A scrolling region needs to be reachable by keyboard.
              // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
            >
              {DEMO_MARKDOWN}
            </pre>
          </section>
        </div>
      </div>
    </div>
    <p
      aria-live="polite"
      className="mx-auto mt-4 max-w-6xl text-center text-destructive text-sm empty:sr-only"
      data-mdx-status
      id="mdx-demo-status"
      role="status"
    />
    <p className="mdx-demo-nojs mx-auto mt-5 max-w-6xl text-center text-muted-foreground text-sm">
      Turn on JavaScript to edit the example.
    </p>
    <p className="mdx-demo-hint mx-auto mt-5 max-w-6xl text-center text-[13px] text-muted-foreground">
      Edit the MDX. The page and the Markdown update as you type.
    </p>
  </div>
);
