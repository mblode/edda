# Docs agents can navigate

> Agents now read more docs than people do, and every merge to main publishes your MDX as HTML for people and indexed Markdown for agents.

Edda, knowledge docs for agents. Hosted is $0. The CLI and renderer are MIT.

Last updated: 16 December 2026

- [Connect GitHub to publish](https://blode.md/oauth/consent)
- [Read the docs](https://blode.co/edda/docs)

## MDX in, HTML and Markdown out

This MDX:

<!-- prettier-ignore -->
```mdx
# Quickstart

Install the CLI, then publish your first page.

<Note>
Run `edda login` once per machine.
</Note>

## Publish

1. Run `edda new docs`
2. Run `edda push docs`

Read the [CLI guide](/docs/cli/overview).
```

publishes an HTML page at `acme.blode.md/quickstart` and this Markdown at `acme.blode.md/quickstart.md`:

<!-- prettier-ignore -->
```md
> ## Documentation Index
> [HTML page](https://acme.blode.md/quickstart)
> [Documentation index](https://acme.blode.md/llms.txt)
> Use the index to discover all available pages before exploring further.

# Quickstart

Install the CLI, then publish your first page.

> [!NOTE]
> Run `edda login` once per machine.

## Publish

1. Run `edda new docs`
2. Run `edda push docs`

Read the [CLI guide](/docs/cli/overview).
```

Built in on every Edda site: `/llms.txt`, `/llms-full.txt`, `/quickstart.md`, `/.well-known/skills`, the WebMCP tools `search_docs`, `read_page`, `get_site_overview`, `read_skill` and `navigate_page`, `Accept: text/markdown`, `docs.json` and MDX.

## Your majority reader is an agent

- **257M** agent requests vs 131M human page loads, across Mintlify-hosted docs in August 2026
- **83%** of agent traffic came through `.md` pages, `llms.txt` or agent skills
- **0.11** failed requests per task when Markdown links to an index, vs 2.23 for HTML

Source: [Mintlify, 2026 State of Knowledge Report](https://www.mintlify.com/state-of-knowledge/2026).

Every Edda site serves the formats agents ask for: `.md` pages, `llms.txt` and an agent skill.

## The merge is the deploy

Your docs live in the repo as MDX, so they go through the same review and deploy as your code.

### Indexed Markdown on every page

Each page has a `.md` twin that opens with a link to `llms.txt`, so an agent that lands on one page can find the rest instead of guessing URLs.

### Tools for browser agents

Every page registers five WebMCP tools (`search_docs`, `read_page`, `get_site_overview`, `read_skill`, `navigate_page`), so an agent in a browser tab can search and read your docs through typed calls.

### Review in the pull request

A docs change is a diff, so it can go in the same pull request as the code it describes, and your team approves them together.

### Publish on merge

The GitHub App deploys on every push to `main`, so the docs change ships the day the product does.

## No second editor. On purpose.

You write docs in your own editor and review them in the pull request, like the code they describe. [Why there is no web editor](https://blode.md/about)

## Hosted or self-hosted

No visual editor, plugin marketplace, SOC 2, SSO or SLA. Support is the founder.

- **Hosted:** $0. Unlimited projects, pages and seats. Custom domains, search, MDX and API references included. [Connect GitHub to publish](https://blode.md/oauth/consent)
- **Self-hosted:** MIT. The same CLI and renderer on your Postgres. No licence keys or telemetry. [View the source on GitHub](https://github.com/mblode/edda)

## Questions

**What is Edda?**
Edda is a docs platform for teams that keep MDX in git. Every merge publishes an HTML site for people and, for agents, llms.txt, a Markdown copy of every page and WebMCP tools. Hosting is $0 and the source is MIT.

**How is Edda different from Mintlify?**
Edda keeps the git workflow and drops the web editor and marketplace: the same MDX files, a smaller docs.json and one command to publish. Hosted Edda is $0, and you can self-host the MIT source. Moving over takes a docs.json rewrite, not a content rewrite.
[Migrate from Mintlify](https://blode.co/edda/docs/guides/migrate-from-mintlify)

**What do agents get from an Edda site?**
llms.txt and llms-full.txt, a .md twin of every page (also served for Accept: text/markdown), discovery headers on every HTML page, a generated agent skill, and five WebMCP tools for browser agents. All of it is rebuilt from the commit you merged.

**Can an AI agent write my docs?**
An agent can draft the change as a pull request like any other code change. Edda publishes what you merge, so a person stays the approver. Edda doesn't include a writing agent of its own.

**Can I see how much agent traffic my docs get?**
Not in Edda yet. Agents fetch server-side and run no JavaScript, so PostHog counts people only. To count agents today, put a proxy you can log in front of the docs and count .md, llms.txt and AI user-agent requests.
[Proxy with Vercel](https://blode.co/edda/docs/guides/proxy-vercel), [Proxy with Cloudflare](https://blode.co/edda/docs/guides/proxy-cloudflare), [Proxy with Nginx](https://blode.co/edda/docs/guides/proxy-nginx)

**What does Edda cost?**
Hosted Edda is $0 with unlimited projects, pages and seats, including custom domains, search, MDX and API references. You do not get a visual editor, a plugin marketplace, SOC 2, SSO or an SLA, and support is the founder. The CLI and renderer are MIT if you self-host.

## Publish your docs on the next merge

Connect GitHub and every merge to main deploys. Or publish from your terminal with the CLI.

[Connect GitHub to publish](https://blode.md/oauth/consent), or install the CLI:

```bash
npm i -g edda-docs
edda login
edda new docs
edda push docs
```
