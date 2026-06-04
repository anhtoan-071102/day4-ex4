# Sprint Burndown Dashboard — Learning Guide

A complete walkthrough of the Sprint Dashboard Forge app: what it does, how it's built,
and why each decision was made. Written for developers who are new to Atlassian Forge.

---

## 1. What the app does

The app adds a **Project Page** to any Jira project. It has three sub-pages accessible
via a sidebar:

| Page | Path | What it shows |
|---|---|---|
| Overview | `/` | Sprint name, start/end date, issue counts, story-point progress |
| Burndown Chart | `/burndown` | Recharts `LineChart` — Ideal vs Actual remaining points |
| Issues | `/issues` | Sortable table of sprint issues (sort by Key) |

---

## 2. Forge fundamentals

### 2.1 What is Forge?

Forge is Atlassian's cloud-development platform. Your code runs **inside Atlassian's
infrastructure** — you don't manage servers or hosting. Apps are deployed with the
`forge deploy` command and installed into a Jira/Confluence site.

### 2.2 App types: UI Kit vs Custom UI

| | UI Kit | Custom UI |
|---|---|---|
| Components | Atlassian's own `@forge/react` component library | Standard React + any npm package |
| Flexibility | Lower — only components Atlassian exports | Higher — full React ecosystem |
| Sandboxing | Stricter | Still sandboxed inside an `<iframe>` |

**This app uses Custom UI** because we need third-party packages (Recharts, React Router).

### 2.3 `manifest.yml`

Every Forge app has a `manifest.yml` that tells Atlassian what the app does:

```yaml
modules:
  jira:projectPage:        # This module adds a page under a Jira project
    - key: sprint-dashboard-hello-world-project-page
      resource: main       # Points to the static build directory
      resolver:
        function: resolver # Backend function the frontend can call
      title: sprint-dashboard

resources:
  - key: main
    path: static/app/build # Where the compiled React app lives
```

### 2.4 The backend resolver (`src/index.js`)

The resolver is a Node.js function that the frontend can call via `invoke()`.
In this app we use mock data only, so the resolver is a minimal placeholder.
In a production app you would call the Jira REST API here using `@forge/api`.

---

## 3. Project structure

```
sprint-dashboard/
├── manifest.yml               ← Forge configuration
├── src/
│   └── index.js               ← Backend resolver (Node.js)
└── static/app/                ← Frontend (React Custom UI)
    ├── package.json
    ├── public/index.html
    └── src/
        ├── index.js           ← React 18 entry point
        ├── App.js             ← Router + sidebar layout
        └── pages/
            ├── OverviewPage.js
            ├── BurndownPage.js
            └── IssuesPage.js
```

---

## 4. Routing in a Forge Custom UI app

### Why not `BrowserRouter`?

A standard `BrowserRouter` reads the URL from `window.location` and rewrites it
with the History API. Inside a Forge iframe, your app **does not own the address bar**.
If you used `BrowserRouter`, the URL would never change, and F5 (refresh) would
always reset to `/`.

### The solution: `view.createHistory()`

`@forge/bridge` exposes `view.createHistory()`, which:

1. Returns a **History v5-compatible object** that Forge manages internally.
2. Stores the current path on the **Forge platform**, not in `window.location`.
3. When Jira reloads the page (F5), Forge restores the saved path — so deep-links work.

### Wiring it up with React Router v7

React Router v7 exports `unstable_HistoryRouter`, which accepts an external
history object:

```jsx
import { unstable_HistoryRouter as HistoryRouter } from 'react-router-dom';
import { view } from '@forge/bridge';

function App() {
    const [history, setHistory] = useState(null);

    useEffect(() => {
        // view.createHistory() is async because Forge must talk to the
        // parent Jira page to retrieve the current navigation state.
        view.createHistory().then(setHistory);
    }, []);

    if (!history) return <div>Loading…</div>;

    return (
        <HistoryRouter history={history} useTransitions={false}>
            ...
        </HistoryRouter>
    );
}
```

> `useTransitions={false}` disables `React.startTransition` wrapping on
> navigation state updates. This keeps routing synchronous, which is safer
> when working with the Forge bridge's async initialization.

### NavLink active styles

React Router v7's `NavLink` accepts a `style` callback:

```jsx
<NavLink
    to="/burndown"
    style={({ isActive }) => isActive ? activeStyle : inactiveStyle}
>
    Burndown Chart
</NavLink>
```

This is how the sidebar highlights the currently active page.

---

## 5. The Burndown Chart (Recharts)

Recharts v3 is a React charting library built on SVG. Key components used:

| Component | Purpose |
|---|---|
| `ResponsiveContainer` | Makes the chart fill its parent width |
| `LineChart` | Container for a line chart |
| `Line` | A single data series (we draw two: Ideal and Actual) |
| `XAxis` / `YAxis` | Axis configuration |
| `CartesianGrid` | Background grid lines |
| `Tooltip` | Hover popup (we use a custom one) |
| `Legend` | Series labels below the chart |

Recharts reads data as an **array of plain objects**:

```js
const data = [
    { day: 'Day 0', ideal: 84, actual: 84 },
    { day: 'Day 1', ideal: 78, actual: 82 },
    ...
];

<Line dataKey="ideal" stroke="#6b778c" />
<Line dataKey="actual" stroke="#0052cc" />
```

The `dataKey` prop tells each `Line` which property to read from the data objects.

---

## 6. The Issues Table

The requirement allows a plain HTML table or TanStack Table. We chose **plain HTML**:

- Zero extra dependencies.
- The sort logic is simple enough to implement in ~10 lines.
- Easier to understand for developers new to the codebase.

**Sorting by Key**: Jira keys look like `PROJ-12`. To sort them correctly we
extract the numeric suffix and compare as numbers, not strings:

```js
function extractNumber(key) {
    const parts = key.split('-');
    return parseInt(parts[parts.length - 1], 10);
}

[...MOCK_ISSUES].sort((a, b) =>
    sortDir === 'asc'
        ? extractNumber(a.key) - extractNumber(b.key)
        : extractNumber(b.key) - extractNumber(a.key)
);
```

String sort would give `PROJ-1, PROJ-11, PROJ-12, PROJ-2` (wrong).
Number sort gives `PROJ-1, PROJ-2, PROJ-3, PROJ-11, PROJ-12` (correct).

`useMemo` is used so the sort only runs when `sortDir` changes:

```js
const sortedIssues = useMemo(() => [...MOCK_ISSUES].sort(...), [sortDir]);
```

---

## 7. React 18 upgrade

react-router-dom v7 requires **React 18** as a peer dependency. The original
scaffolded project used React 16. Two changes were needed:

**`static/app/package.json`**
```json
"react": "^18",
"react-dom": "^18"
```

**`static/app/src/index.js`** — React 18 replaces `ReactDOM.render` with `createRoot`:

```js
// React 16/17 (old):
ReactDOM.render(<App />, document.getElementById('root'));

// React 18 (new):
const root = createRoot(document.getElementById('root'));
root.render(<App />);
```

---

## 8. Build & deploy workflow

```bash
# 1. Build the React static app
cd static/app
npm run build

# 2. Validate the Forge manifest (catches YAML/config errors early)
cd ../..  # back to app root
forge lint

# 3. Deploy to the development environment
forge deploy --non-interactive -e development

# 4. If scopes or egress rules changed, reinstall:
forge install --non-interactive --upgrade \
    --site <your-site>.atlassian.net \
    --product jira \
    --environment development
```

> **Tip**: Run `forge lint` before every deploy. It catches manifest errors
> instantly without a full deploy cycle.

---

## 9. Key design decisions

| Decision | Reason |
|---|---|
| Custom UI (not UI Kit) | Required Recharts for the chart; UI Kit's built-in `LineChart` is limited |
| Mock data | The exercise spec says "data mock OK"; avoids needing real Jira API scopes |
| Plain HTML table | Simpler than TanStack Table for a single sortable column |
| Inline styles (no CSS modules) | Keeps each component self-contained; no build config changes needed |
| `useTransitions={false}` | Avoids `React.startTransition` timing issues with the async Forge bridge |
