# AI Assist Chat UI

A chat interface for AI agents, with multiple conversations. Built for the
**Inventory Assistant** (the `ai-asist-warehouse` backend), but agent-agnostic:
it talks to any backend that implements the small `/chat` contract below.

React 19 · Vite · TypeScript · MUI. Dark "Midnight" theme: near-black surfaces, one violet accent.

The UI never talks to a database or holds API keys. It only calls the agent
backend over HTTP; the backend owns the database and LLM access.

## Run

```bash
pnpm install
cp .env.example .env   # adjust if the backend is not on 127.0.0.1:8000
pnpm dev               # http://localhost:5173
```

Start the agent backend first. Port 5173 is fixed (`strictPort`) because the
backend's CORS allows that origin by default.

| Script         | Does                                         |
| -------------- | -------------------------------------------- |
| `pnpm dev`     | Dev server with hot reload                   |
| `pnpm build`   | Type-check, then production build to `dist/` |
| `pnpm preview` | Serve the production build                   |
| `pnpm format`  | Prettier                                     |

## Configuration (`.env`)

| Variable                | Default                 | What it is                                                                 |
| ----------------------- | ----------------------- | -------------------------------------------------------------------------- |
| `VITE_AGENT_URL`        | `http://127.0.0.1:8000` | Agent backend base URL; all API calls go to `{VITE_AGENT_URL}/...`         |
| `VITE_APP_NAME`         | `Inventory Assistant`   | Name in the sidebar, header and browser tab                                |
| `VITE_ENABLE_DOCUMENTS` | `true`                  | Show the Documents page. Set `false` for agents without `/documents`       |
| `VITE_ENABLE_APPROVALS` | `true`                  | Show the Approvals page. Set `false` for agents without `/purchase-orders` |

Agent-specific settings live in `src/app/agentProfile.ts`: the orb icon (any
`@mui/icons-material` icon; default is stacked blocks, WidgetsRounded), tagline, input
placeholder and starter prompts. Colours are in `src/app/theme/tokens.ts`.

## Features

- Sidebar with all conversations, most recent first; new chat, rename,
  delete. On small screens the sidebar is a drawer.
- Conversations are titled from their first question.
- Agent replies without bubbles, rendered as Markdown (tables, lists, code).
  User messages in a quiet grey bubble.
- Which tools the agent called is not shown; tool results are only used
  behind the scenes (e.g. for source chips).
- New chat: greeting with the input box centred under it and starter-prompt
  pills below. Once the conversation starts, the input moves to the bottom
  with a short disclaimer (`agentProfile.disclaimer`). A shimmering
  "Thinking…" shows while the agent works.
- The assistant orb uses a Material icon (Apache-2.0) on our own gradient —
  deliberately not any AI vendor's logo.
- Enter sends, Shift+Enter adds a line.
- **Source chips** under answers that used a document search, e.g.
  `supplier-policy.pdf · p. 1`; hover to read the matching passage.
- **What can this assistant do?** (ⓘ in the chat header): the agent's tools and
  their descriptions, from `GET /chat/tools`.
- **Backend status** in the sidebar footer: Connected / Backend degraded
  (database unreachable) / Backend offline, from `GET /health`, rechecked every
  30 s and on window focus; click to recheck.
- **Documents page** (`/documents`, optional): drag-and-drop or browse to upload
  a PDF (checked client-side: PDF only, max 20 MB), list with pages, chunks and
  upload time, delete with confirmation. Uploading a file name that already
  exists asks before replacing it. Uploads show "Processing…" until the backend
  has extracted, chunked and embedded the PDF.

- **Approvals page** (`/approvals`, optional): the inbox of draft purchase
  orders the agents created. Each card shows product, quantity, value, the
  required approver, "Created by AI" and the AI review notes (a CONCERN is
  highlighted). Approve, or reject with a required reason. Tabs for approved
  and rejected orders with who decided and when. Clicking Approve or Reject
  opens a dialog asking for **your name** and **your role** (Staff /
  Warehouse Manager / Operations Director) -- and for a rejection, the reason.
  The last name and role are remembered in this browser to prefill it. The
  backend refuses a role below the order's required approver and the page
  shows its reason. There is no login yet, so the role is trusted, not
  verified.

## Backend endpoints used

| Endpoint                                                                   | Used for            | Required?                         |
| -------------------------------------------------------------------------- | ------------------- | --------------------------------- |
| `POST /chat`                                                               | Chat                | Yes                               |
| `GET /health`                                                              | Status dot          | No (shows "offline" if missing)   |
| `GET /chat/tools`                                                          | Capabilities dialog | No (dialog shows the error)       |
| `GET/POST /documents`, `DELETE /documents/{title}`                         | Documents page      | Only with `VITE_ENABLE_DOCUMENTS` |
| `GET /purchase-orders`, `POST /purchase-orders/{id}/approve` and `/reject` | Approvals page      | Only with `VITE_ENABLE_APPROVALS` |

## Where conversations are stored

In **this browser's localStorage** — they survive reloads but are not shared
across browsers or devices. The UI sends the agent's `conversation_id` with
each message so the agent remembers earlier turns. If the backend restarts and
loses its memory, old chats still display, but the agent no longer remembers
them; start a new chat.

## Using it with another agent

The UI depends only on the `AgentClient` interface
(`src/features/agent/types.ts`):

```ts
send({ message, conversationId? }) => Promise<{ conversationId, text, toolCalls }>
```

**Same contract** — point `VITE_AGENT_URL` at it. The backend must accept
`POST /chat` with `{"message": string, "conversation_id"?: string}` and return:

```json
{
  "conversation_id": "string",
  "reply": "markdown text",
  "tool_calls": [{ "name": "string", "args": {}, "result": {}, "error": false }]
}
```

`tool_calls` is optional. Errors should be non-2xx with `{"detail": "..."}`
(FastAPI's default), which the UI shows in the conversation.

**Citations** — any tool whose result contains
`{ "results": [{ "source": "...", "pages"?: "...", "text"?: "..." }] }` gets
source chips automatically (`src/features/chat/citations.ts`).

**Different contract** — write another `AgentClient` next to
`httpAgentClient.ts` and use it in `src/features/agent/index.ts`. No component
changes needed. Then update `agentProfile.ts` and `VITE_APP_NAME`.

## Structure

```
src/
├── main.tsx, App.tsx
├── app/
│   ├── providers.tsx        # router, theme, error boundary, React Query, conversations
│   ├── queryClient.ts       # server state: documents, tools, health
│   ├── agentProfile.ts      # agent name, orb icon, texts, starter prompts
│   └── theme/               # tokens -> palette + component overrides
├── lib/                     # env, ids, http (request + readable errors)
├── components/
│   ├── common/              # AssistantOrb, ErrorBoundary, ConfirmDialog
│   └── layout/              # AppLayout (sidebar + routes), PageHeader
└── features/
    ├── agent/               # AgentClient interface + HTTP implementation
    ├── conversations/       # reducer, localStorage, provider, hooks, sidebar UI
    ├── chat/                # chat page: messages, sources, tool calls, composer
    ├── documents/           # documents page: api, hooks, dropzone, list
    ├── approvals/           # approvals page: api, hooks, order cards, decision dialog
    ├── capabilities/        # "What can this assistant do?" dialog
    └── status/              # backend health check + status dot
```

Chat state goes through one reducer (`features/conversations/reducer.ts`);
server data (documents, tools, health) through React Query.
State and actions are separate contexts, so components that only trigger
actions don't re-render on every new message.
