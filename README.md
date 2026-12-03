# Fair Split

A Kiro Crew app that splits tasks fairly across agents using the [Cleaver](https://github.com/zenyaa07/cleaver) round-robin algorithm.

## What it does

1. The **fair-split agent** collects an effort cost from each agent for every task.
2. It calls Cleaver's `round_robin` tool — no fairness logic lives here.
3. `round_robin` returns each agent's bundle (tasks + total cost) and an EF1 verdict.
4. The agent reports the result in chat and saves it to app storage.
5. The **Fair Split dashboard page** shows a live table: agent, assigned tasks, total cost, and EF1 pass/fail.

## Install

### Prerequisites

- Kiro Crew installed and running
- Node.js 18+
- [Cleaver](https://github.com/zenyaa07/cleaver) cloned anywhere on your machine. Then open `app.json` and set the MCP server `args` to the **absolute** path of `mcp/server.js` in your clone (a relative path breaks, because installing the app copies its folder).

### Steps

```bash
# 1. Clone this repo
git clone https://github.com/zenyaa07/cleaver-crew
cd cleaver-crew

# 2. Install via the Kiro Crew dashboard
#    App Store → Install from local path → select the cleaver-crew folder
#    (or use the REST API)
curl -X POST http://localhost:5476/api/apps/install \
  -H 'Content-Type: application/json' \
  -d '{"source": "./cleaver-crew"}'

# 3. Enable
curl -X POST http://localhost:5476/api/apps/cleaver-fair-split/enable

# 4. The UI build runs automatically via setup.onInstall.
#    To build manually:
cd ui && npm install && npm run build
```

### Dev mode

```bash
kirocrew app dev cleaver-fair-split
```

## Usage

1. Open the **Fair Split** page in the Kiro Crew sidebar.
2. If no split exists yet, click **Run a split** (or start a chat with the `fair-split` agent directly).
3. Give the agent the agent names, task names, and each agent's cost per task.
4. The agent calls `round_robin`, reports results in chat, and saves them to the dashboard.

## Cleaver

Round-robin fairness logic: [github.com/zenyaa07/cleaver](https://github.com/zenyaa07/cleaver)

## License

MIT
