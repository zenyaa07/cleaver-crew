---
name: fair-split
description: Teaches the fair-split agent how to call the Cleaver round_robin tool and how to interpret its output.
triggers: [split, tasks, round_robin, cleaver, ef1, fairness, assign]
always: false
---

# Fair Split — Cleaver round_robin protocol

## What round_robin does

Round-robin fair division. Agents take turns in row order. On each turn the
active agent picks the remaining task that costs it the least. The result is
the most envy-free assignment the greedy round-robin strategy can produce.

Costs represent **effort**: lower is better. Each agent should give a cost
for every task before the call is made.

## Call format

```json
{
  "items": ["Task A", "Task B", "Task C"],
  "costsPerAgent": [
    [3, 1, 2],
    [2, 3, 1],
    [1, 2, 3]
  ]
}
```

- `items` — array of task names, 1–100 entries, each unique.
- `costsPerAgent` — one row per agent, same order as agents. Each row has one
  cost per task, same order as `items`. Values are finite numbers ≥ 0.
  Row order is turn order: agent at index 0 picks first.

## Result schema

```json
{
  "bundles": [
    { "agent": 0, "tasks": ["Task B"], "totalCost": 1 },
    { "agent": 1, "tasks": ["Task C"], "totalCost": 1 },
    { "agent": 2, "tasks": ["Task A"], "totalCost": 1 }
  ],
  "totals": [1, 1, 1],
  "ef1": {
    "ef1": true,
    "pairs": [
      { "a": 0, "b": 1, "ef1": true },
      { "a": 0, "b": 2, "ef1": true },
      { "a": 1, "b": 2, "ef1": true }
    ]
  }
}
```

- `bundles` — one entry per agent (index matches costsPerAgent row). `tasks`
  are in pick order. `totalCost` is the sum of costs for the tasks assigned.
- `totals` — same as `bundles[i].totalCost`, in agent order.
- `ef1.ef1` — `true` if the whole split is envy-free up to one task. This is
  the headline fairness verdict.
- `ef1.pairs` — per-pair breakdown. Keys are `a` and `b` (agent indices) and
  `ef1` (boolean). Agent `a` does not envy agent `b` after removing one task
  from `b`'s bundle.

## Saving to the dashboard

After calling round_robin and reporting to the user, write the result to the
app config file so the dashboard page can display it.

**Use node, not PowerShell.** PowerShell `Out-File` and `Set-Content` write a
UTF-8 BOM by default, which breaks JSON parsing. Node `fs.writeFileSync` with
`'utf8'` writes clean UTF-8 with no BOM.

### Step 1 — find the data directory

```
node -e "const os=require('os'),p=require('path'); console.log(p.join(os.homedir(),'.kiro','crew','apps','cleaver-fair-split','data'));"
```

### Step 2 — build the payload

```json
{
  "latest_split": {
    "recordedAt": "<ISO timestamp>",
    "agentNames": ["Alice", "Bob", "Carol"],
    "taskNames": ["Task A", "Task B", "Task C"],
    "bundles": [
      { "agent": 0, "name": "Alice", "tasks": ["Task B"], "totalCost": 1 },
      { "agent": 1, "name": "Bob",   "tasks": ["Task C"], "totalCost": 1 },
      { "agent": 2, "name": "Carol", "tasks": ["Task A"], "totalCost": 1 }
    ],
    "totals": [1, 1, 1],
    "ef1": true,
    "pairs": [
      { "a": 0, "b": 1, "ef1": true },
      { "a": 0, "b": 2, "ef1": true },
      { "a": 1, "b": 2, "ef1": true }
    ]
  }
}
```

Note: `ef1` at the top level of `latest_split` is the boolean from
`result.ef1.ef1`. `pairs` is the array from `result.ef1.pairs`.
Each bundle gets a `name` field added from `agentNames[bundle.agent]`.

### Step 3 — write the file

Replace `<DATA_DIR>` with the path from Step 1 and `<PAYLOAD_JSON>` with the
exact JSON string of the payload:

```
node -e "const fs=require('fs'); fs.writeFileSync('<DATA_DIR>/config.json', JSON.stringify(<PAYLOAD_OBJECT>, null, 2), 'utf8');"
```

In practice, build the payload as a JS object literal inside the `-e` string
so you do not need a temporary file. Example (substitute real values):

```
node -e "
const fs = require('fs');
const payload = { latest_split: { recordedAt: new Date().toISOString(), agentNames: ['Alice','Bob','Carol'], taskNames: ['Task A','Task B','Task C'], bundles: [{agent:0,name:'Alice',tasks:['Task B'],totalCost:1},{agent:1,name:'Bob',tasks:['Task C'],totalCost:1},{agent:2,name:'Carol',tasks:['Task A'],totalCost:1}], totals: [1,1,1], ef1: true, pairs: [{a:0,b:1,ef1:true},{a:0,b:2,ef1:true},{a:1,b:2,ef1:true}] } };
fs.writeFileSync(require('path').join(require('os').homedir(),'.kiro','crew','apps','cleaver-fair-split','data','config.json'), JSON.stringify(payload, null, 2), 'utf8');
"
```

## Reporting to the user

For each agent (use the name the user gave, not the index):

```
Agent: Alice
  Tasks: Task B
  Total cost: 1

Agent: Bob
  Tasks: Task C
  Total cost: 1

Agent: Carol
  Tasks: Task A
  Total cost: 1

EF1: PASS
```

If EF1 is false, list the failing pairs by name, e.g.:
"EF1: FAIL — Alice envies Bob even after removing one task."

## Never

- Compute fairness yourself. Call round_robin; report what it returns.
- Alter the order of rows in costsPerAgent — it controls who picks first.
- Invent costs. If a cost is missing, ask the user before calling the tool.
- Use PowerShell to write config.json — it adds a UTF-8 BOM. Use node only.
- Search for gateway tokens or try HTTP PUT — write the file directly with node.
