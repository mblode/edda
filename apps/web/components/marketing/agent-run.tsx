interface ToolCall {
  args: string;
  name: string;
  result: string;
}

const CALLS: ToolCall[] = [
  {
    args: '{ query: "publish" }',
    name: "search_docs",
    result: "Quickstart › Publish",
  },
  {
    args: '{ path: "/quickstart" }',
    name: "read_page",
    result: "the page as Markdown",
  },
];

/**
 * A browser agent answering from the docs through WebMCP, drawn like a chat
 * agent: the question on the right, each tool call as a numbered step, then
 * the answer. Static, so it renders without hydration. The run is an example;
 * the tool names and the answer match the demo's quickstart.
 */
export const AgentRun = () => (
  <figure className="panel">
    <figcaption className="flex items-center justify-between gap-4 px-6 pt-6 text-muted-foreground text-xs md:px-10 md:pt-8">
      <span>Browser agent on acme.blode.md</span>
      <span>Example run</span>
    </figcaption>
    <div className="flex flex-col gap-5 px-6 pt-6 pb-6 text-[14px] leading-6 md:px-10 md:pb-8">
      <p className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-background px-4 py-2.5 ring-1 ring-foreground/8">
        How do I publish these docs?
      </p>
      <ol className="flex flex-col gap-2">
        {CALLS.map((call, index) => (
          <li
            className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 rounded-xl bg-background/60 px-3 py-2.5 ring-1 ring-foreground/6"
            key={call.name}
          >
            <span
              aria-hidden="true"
              className="mt-px flex size-5 items-center justify-center rounded-full bg-foreground font-mono text-[11px] text-background tabular-nums"
            >
              {index + 1}
            </span>
            <span className="min-w-0 break-words font-mono text-[13px]">
              <span className="sr-only">Tool call {index + 1}: </span>
              <span className="font-medium">{call.name}</span>{" "}
              <span className="text-muted-foreground">{call.args}</span>
            </span>
            <span className="col-start-2 text-[13px] text-muted-foreground">
              <span aria-hidden="true">→ </span>
              <span className="sr-only">Returned </span>
              {call.result}
            </span>
          </li>
        ))}
      </ol>
      <p className="max-w-[90%] text-pretty">
        Run <code className="font-mono text-[13px]">edda login</code> once per
        machine, then{" "}
        <code className="font-mono text-[13px]">edda new docs</code> and{" "}
        <code className="font-mono text-[13px]">edda push docs</code>.
      </p>
    </div>
  </figure>
);
