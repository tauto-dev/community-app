"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { fetchRunDistribution } from "@/server/actions/statistics.actions";
import type { RunDistribution, RunDistributionItem } from "@/types";
import { seedKey, takeSeed, type Seed } from "@/lib/analytics/seed";
import { getColor } from "./runDistributionColors";

export type GroupBy = "status" | "play";
type DateRange = { from_date?: string; to_date?: string; runner?: string };

/** The distribution for a grouping and range: the seed while it matches, else fetched. The search resets on each change. */
export function useRunDistribution(
  namespace: string,
  groupBy: GroupBy,
  dateRange: DateRange | undefined,
  seed: Seed<RunDistribution> | undefined,
) {
  const seedRef = useRef(seed);
  const [data, setData] = useState<RunDistributionItem[]>(seed?.data.data ?? []);
  const [isPending, startTransition] = useTransition();
  const [hasFetched, setHasFetched] = useState(Boolean(seed));
  // A null or rejected answer is a failed fetch, never "no runs"; `attempt` re-runs it.
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");

  const lastFetchKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setSearch("");

    const key = JSON.stringify({ namespace, groupBy, dateRange, attempt });
    const seeded = takeSeed(seedRef, seedKey(namespace, groupBy, dateRange));
    if (seeded) {
      setData(seeded.data ?? []);
      setHasFetched(true);
      lastFetchKeyRef.current = key;
      return;
    }
    // Avoid duplicate identical fetches (e.g. dev Strict Mode or re-renders)
    if (inFlightRef.current && lastFetchKeyRef.current === key) return;
    if (lastFetchKeyRef.current === key && hasFetched) return;

    inFlightRef.current = true;

    startTransition(async () => {
      try {
        const result = await fetchRunDistribution(namespace, groupBy, dateRange).catch(() => null);
        if (cancelled) return;
        setData(result?.data ?? []);
        setFailed(result === null);
        setHasFetched(true);
        lastFetchKeyRef.current = key;
      } finally {
        inFlightRef.current = false;
      }
    });

    return () => { cancelled = true; };
  }, [namespace, groupBy, dateRange, hasFetched, attempt]);

  return { data, isPending, hasFetched, failed, retry: () => setAttempt((n) => n + 1), search, setSearch };
}

/** Totals, the rows sorted and searched, and what the donut (by status) or the bars (by play) draw. */
export function useDistributionView(data: RunDistributionItem[], search: string, groupBy: GroupBy) {
  const totalCount = useMemo(() => data.reduce((s, d) => s + d.count, 0), [data]);
  const totalDuration = useMemo(() => data.reduce((s, d) => s + d.total_duration_seconds, 0), [data]);

  const sorted = useMemo(
    () => [...data]
      .filter((d) => d.label != null)
      .sort((a, b) => b.count - a.count),
    [data],
  );

  const needle = search.trim().toLowerCase();

  const filtered = useMemo(
    () => needle ? sorted.filter((d) => (d.label ?? "").toLowerCase().includes(needle)) : sorted,
    [sorted, needle],
  );

  const filteredCount = useMemo(() => filtered.reduce((s, d) => s + d.count, 0), [filtered]);

  const isRing = groupBy === "status";

  const pieData = useMemo(() => {
    if (!isRing) return [];
    return filtered.map((item, i) => ({
      name: item.label,
      value: item.count,
      duration: item.total_duration_seconds,
      fill: getColor(item.label, i),
      pct: filteredCount > 0 ? `${Math.round((item.count / filteredCount) * 100)}%` : "0%",
    }));
  }, [filtered, isRing, filteredCount]);

  const barData = useMemo(() => {
    if (isRing) return [];
    return filtered.slice(0, 12).map((item, i) => ({
      ...item,
      fill: getColor(item.label, i),
    }));
  }, [filtered, isRing]);

  return { totalCount, totalDuration, sorted, needle, filtered, filteredCount, isRing, pieData, barData };
}
