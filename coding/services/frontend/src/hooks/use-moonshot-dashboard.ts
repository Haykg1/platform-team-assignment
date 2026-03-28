'use client';

import { useEffect, useState } from 'react';

export type MoonshotDashboardState = {
  welcome: string | null;
  welcomeMeta: string | null;
  eventPayload: string | null;
  fetchError: string | null;
  sseConnected: boolean;
};

export function useMoonshotDashboard(): MoonshotDashboardState {
  const [welcome, setWelcome] = useState<string | null>(null);
  const [welcomeMeta, setWelcomeMeta] = useState<string | null>(null);
  const [eventPayload, setEventPayload] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [sseConnected, setSseConnected] = useState(false);

  useEffect(() => {
    const base =
      process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';

    fetch(`${base}/api/welcome`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<{ message: string; timestamp: string }>;
      })
      .then((d) => {
        setWelcome(d.message);
        setWelcomeMeta(d.timestamp);
        setFetchError(null);
      })
      .catch((e: Error) => {
        setFetchError(e.message);
      });

    const es = new EventSource('/api/events');
    es.onopen = () => setSseConnected(true);
    es.onmessage = (ev) => {
      setEventPayload(ev.data);
    };
    es.onerror = () => {
      setSseConnected(false);
    };

    return () => {
      es.close();
    };
  }, []);

  return {
    welcome,
    welcomeMeta,
    eventPayload,
    fetchError,
    sseConnected,
  };
}
