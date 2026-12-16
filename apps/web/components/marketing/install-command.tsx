interface InstallCommandProps {
  commands: { command: string; label: string }[];
}

/**
 * Local mirror of `@blode/install-command`. The copy button, its copied and
 * error states, and `install_command_copied` live in `public/landing.js`
 * (the `onCopy` callback's job), so this renders without hydration. Without
 * JavaScript the button hides and the commands stay selectable. The `$`
 * prompts are generated content, so a manual copy leaves them out.
 */
export const InstallCommand = ({ commands }: InstallCommandProps) => (
  <div className="flex flex-col gap-4">
    {commands.map((item) => (
      <div
        className="overflow-hidden rounded-[18px] bg-foreground/[0.045] font-mono text-[13px] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_10%,transparent),inset_0_1px_0_color-mix(in_oklab,var(--foreground)_8%,transparent),0_24px_48px_-24px_rgb(0_0_0/0.5)] backdrop-blur-md"
        data-copy-scope
        key={item.label}
      >
        <div className="flex h-12 items-center justify-between gap-4 border-foreground/8 border-b pr-2 pl-4 font-sans md:pl-5">
          <span className="flex items-center gap-2.5 font-mono text-[11px] text-muted-foreground uppercase tracking-[0.08em]">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-primary"
            />
            {item.label}
          </span>
          <button
            aria-label={`Copy ${item.label} commands`}
            className="relative inline-flex h-8 min-w-[4.5rem] items-center justify-center rounded-full bg-foreground/[0.07] px-3.5 font-medium text-[12.5px] text-foreground/90 shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_10%,transparent)] outline-none transition-[background-color,transform] duration-150 after:absolute after:-inset-2 hover:bg-foreground/[0.12] focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
            data-copy-command={item.command}
            data-copy-label="Copy"
            data-copy-variant={item.label.toLowerCase()}
            type="button"
          >
            Copy
          </button>
        </div>
        <p
          aria-live="polite"
          className="px-4 pt-3 font-sans text-muted-foreground text-xs empty:sr-only md:px-5"
          data-copy-status
          role="status"
        />
        <pre className="overflow-x-auto whitespace-pre px-4 py-4 leading-7 md:px-5">
          <code>
            {item.command.split("\n").map((line) => (
              <span
                className="block before:mr-3 before:select-none before:text-foreground/30 before:content-['$']"
                key={line}
              >
                {line}
              </span>
            ))}
          </code>
        </pre>
      </div>
    ))}
  </div>
);
