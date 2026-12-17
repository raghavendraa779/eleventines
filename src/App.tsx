import { useEffect, useState } from "react";

import { getEventCount, recordSystemPing } from "./lib/ipc";
import type { SpineStats } from "./types/system";

export function App() {
  const [stats, setStats] = useState<SpineStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isPinging, setIsPinging] = useState<boolean>(false);

  useEffect(() => {
    let active = true;

    async function loadStats() {
      try {
        const result = await getEventCount();
        if (active) {
          setStats(result);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadStats();
    return () => {
      active = false;
    };
  }, []);

  async function handleSendPing() {
    setIsPinging(true);
    setError(null);
    try {
      const updated = await recordSystemPing("manual");
      setStats(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsPinging(false);
    }
  }

  return (
    <main className="spine-shell">
      <section className="spine-card" aria-label="Eleventines Spine Status">
        <header className="spine-header">
          <h1 className="spine-title">Eleventines</h1>
          <span className="spine-badge">M0 Spine</span>
        </header>

        <div className="spine-metric">
          <span className="spine-label">SQLite Event Store Count</span>
          {isLoading ? (
            <span className="spine-count">...</span>
          ) : (
            <span className="spine-count" data-testid="event-count">
              {stats?.eventCount ?? 0}
            </span>
          )}
        </div>

        {stats?.lastHlcTimestamp ? (
          <div className="spine-meta">
            <span>
              Last Source: <code>{stats.lastPingSource ?? "unknown"}</code>
            </span>
            <span>
              Last HLC: <code>{stats.lastHlcTimestamp}</code>
            </span>
          </div>
        ) : null}

        {error ? (
          <p className="spine-error" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="button"
          className="spine-button"
          onClick={() => void handleSendPing()}
          disabled={isLoading || isPinging}
        >
          {isPinging ? "Recording Ping..." : "Send Test Ping"}
        </button>
      </section>
    </main>
  );
}

export default App;
