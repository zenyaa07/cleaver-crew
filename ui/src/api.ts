// All gateway I/O lives here. No rendering, no business logic.
//
// Storage: app config is the correct SDK-backed key/value store for UI pages.
// The agent writes the split as JSON to /api/apps/cleaver-fair-split/config
// under the key "latest_split". The page reads that same endpoint.

import { useAppApi } from '@kirocrew/app-sdk';
import { useEffect, useState } from 'react';
import type { SplitResult } from './data';

const CONFIG_PATH = '/api/apps/cleaver-fair-split/config';
const POLL_MS = 5000;

/** Fetch the latest split result from app config. Returns null when none exists yet. */
async function fetchLatestSplit(api: ReturnType<typeof useAppApi>): Promise<SplitResult | null> {
  try {
    const config = await api.get(CONFIG_PATH) as Record<string, unknown>;
    if (!config || !config.latest_split) return null;
    return config.latest_split as SplitResult;
  } catch {
    return null;
  }
}

/** Hook: polls for the latest split result every POLL_MS ms. */
export function useLatestSplit(): { data: SplitResult | null; loading: boolean } {
  const api = useAppApi();
  const [data, setData] = useState<SplitResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    async function load() {
      const result = await fetchLatestSplit(api);
      if (alive) {
        setData(result);
        setLoading(false);
      }
    }

    load();
    const timer = setInterval(load, POLL_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [api]);

  return { data, loading };
}
