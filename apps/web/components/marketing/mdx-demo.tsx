import { DEMO_HTML, DEMO_MARKDOWN, DEMO_SOURCE } from "@/lib/mdx-demo";

/**
 * Pane header: what the pane is, then where it lives. The `{" "}` keeps the
 * label's accessible name "MDX docs/quickstart.mdx" rather than one word.
 */
const PaneTitle = ({ name, path }: { name: string; path: string }) => (
  <>
    <span className="font-medium text-foreground">{name}</span>{" "}
    <span className="truncate font-mono text-muted-foreground">{path}</span>
  </>
);

const paneHeader =
  "flex min-h-11 items-center gap-3 border-foreground/8 border-b px-4 text-xs md:px-5";

/**
 * The signature moment: edit MDX on the left, see the published HTML and the
 * agent Markdown on the right. Server-rendered with the example's real output;
 * `public/landing.js` makes the editor live.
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
    <div className="window mx-auto grid max-w-6xl text-left lg:grid-cols-2">
      <div className="flex min-w-0 flex-col border-foreground/8 border-b bg-surface lg:border-r lg:border-b-0">
        <div className={`${paneHeader} justify-between`}>
          <label
            className="flex min-w-0 items-center gap-3"
            htmlFor="mdx-demo-input"
          >
            <PaneTitle name="MDX" path="docs/quickstart.mdx" />
          </label>
          <button
            className="-mr-2 inline-flex h-11 shrink-0 items-center rounded-md px-2 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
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
          className="min-h-80 w-full flex-1 resize-y bg-transparent p-4 font-mono [font-variant-ligatures:none] text-base leading-6 caret-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:p-5 md:text-[13px]"
          data-mdx-input
          defaultValue={DEMO_SOURCE}
          id="mdx-demo-input"
          maxLength={4000}
          readOnly
          spellCheck={false}
          suppressHydrationWarning
        />
      </div>
      <div className="flex min-w-0 flex-col">
        <section
          aria-label="HTML out: the published page"
          className="border-foreground/8 border-b"
        >
          <div className={paneHeader}>
            <PaneTitle name="Page" path="acme.blode.md/quickstart" />
          </div>
          <div
            className="mdx-demo-preview p-5 md:p-6"
            data-mdx-preview
            // oxlint-disable-next-line no-danger -- fixed example, output of the escaping renderer in public/landing.js
            dangerouslySetInnerHTML={{ __html: DEMO_HTML }}
          />
        </section>
        <section
          aria-label="Markdown out: what agents fetch"
          className="flex-1"
        >
          <div className={paneHeader}>
            <PaneTitle name="Markdown" path="acme.blode.md/quickstart.md" />
          </div>
          <pre
            className="overflow-x-auto whitespace-pre-wrap break-words p-4 font-mono text-[13px] text-muted-foreground leading-6 md:p-5"
            data-mdx-output
          >
            {DEMO_MARKDOWN}
          </pre>
        </section>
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
    <p className="mdx-demo-hint mx-auto mt-5 max-w-6xl text-center text-muted-foreground text-sm">
      Edit the MDX. The page and the Markdown update as you type.
    </p>
  </div>
);
