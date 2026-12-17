import { MediaCard } from "@/components/marketing/feature-rows";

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
  <MediaCard caption="Browser agent on acme.blode.md" meta="Example run">
    <div className="flex flex-col gap-4 px-5 py-5 text-[14px] leading-6 md:px-6 md:py-6">
      <p className="ml-auto max-w-[85%] rounded-[14px] rounded-br-[4px] bg-foreground px-3.5 py-2 text-background">
        How do I publish these docs?
      </p>
      <ol className="feat-calls">
        {CALLS.map((call, index) => (
          <li
            className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 px-3 py-2.5"
            key={call.name}
          >
            <span aria-hidden="true" className="feat-step">
              {index + 1}
            </span>
            <span className="min-w-0 break-words font-mono text-[12.5px] leading-5">
              <span className="sr-only">Tool call {index + 1}: </span>
              <span className="font-medium">{call.name}</span>{" "}
              <span className="text-muted-foreground">{call.args}</span>
            </span>
            <span className="col-start-2 mt-0.5 text-[13px] text-muted-foreground leading-5">
              <span aria-hidden="true">→ </span>
              <span className="sr-only">Returned </span>
              {call.result}
            </span>
          </li>
        ))}
      </ol>
      <p className="max-w-[92%] text-pretty">
        Run <code className="feat-code">edda login</code> once per machine, then{" "}
        <code className="feat-code">edda new docs</code> and{" "}
        <code className="feat-code">edda push docs</code>.
      </p>
    </div>
  </MediaCard>
);
