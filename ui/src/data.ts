// Types that mirror the round_robin result stored by the agent.
// This file has no imports and no side effects — data shapes only.

export interface AgentBundle {
  /** Agent index (0-based) from round_robin */
  agent: number;
  /** Human-readable name supplied at split time */
  name: string;
  /** Task names in pick order */
  tasks: string[];
  /** Sum of costs for assigned tasks */
  totalCost: number;
}

export interface EF1Pair {
  a: number;
  b: number;
  ef1: boolean;
}

export interface SplitResult {
  /** ISO timestamp of when the split was recorded */
  recordedAt: string;
  /** Names used for each agent, same order as bundles */
  agentNames: string[];
  /** Task names, same order as items passed to round_robin */
  taskNames: string[];
  /** One entry per agent */
  bundles: AgentBundle[];
  /** raw totals array from round_robin */
  totals: number[];
  /** EF1 headline verdict */
  ef1: boolean;
  /** Per-pair breakdown */
  pairs: EF1Pair[];
}
