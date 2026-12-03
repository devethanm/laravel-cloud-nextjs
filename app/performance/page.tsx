import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Bar, Footer } from "../chrome";
import { collect, hasDatabase, nextVersion, nodeVersion, sleepQuery } from "@/lib/status";

export const metadata: Metadata = { title: "Performance" };

const STREAMS = [
  { label: "fast boundary", seconds: 0 },
  { label: "select pg_sleep(0.3)", seconds: 0.3 },
  { label: "select pg_sleep(0.8)", seconds: 0.8 },
];

export default function Performance() {
  return (
    <>
      <Bar tab="performance" />

      <div className="head">
        <h1>Performance</h1>
        <div className="meta"><span>measured on this request</span><span>node <b>{nodeVersion}</b></span><span>next <b>{nextVersion}</b></span></div>
      </div>

      <Suspense fallback={<GridShell />}>
        <Stats />
      </Suspense>

      <section className="panel">
        <div className="panel-head">
          <span className="label">React Server Components + Suspense</span>
          <span className="note">each row is its own boundary, streamed as its query finishes</span>
        </div>
        <div className="panel-body">
          <Suspense fallback={<p>streaming…</p>}>
            <Streams />
          </Suspense>
        </div>
      </section>

      <Footer />
    </>
  );
}

async function Stats() {
  await connection();
  const s = await collect();
  const t = s.timings_ms;

  return (
    <>
      <section className="grid">
        <Stat label="request" value={t.request} unit="ms" />
        <Stat label="db round trip" value={t.db} unit="ms" off={s.database} />
        <Stat label="cache round trip" value={t.cache} unit="ms" off={s.cache} />
        <Stat label="memory (rss)" value={s.memory_rss_mb} unit="MB" />
        <Stat label="uptime" value={s.uptime_s} unit="s" />
        <Stat label="visits" value={s.visits} off="needs a database" />
      </section>

      {s.errors && (
        <section className="panel">
          <div className="panel-head"><span className="label">errors</span></div>
          <div className="panel-body"><pre>{s.errors.join("\n")}</pre></div>
        </section>
      )}
    </>
  );
}

async function Streams() {
  await connection();
  if (!hasDatabase()) {
    return <p>Attach a database to watch three query results stream into this panel as each one finishes.</p>;
  }

  return (
    <dl className="kv">
      {STREAMS.map((stream) => (
        <Suspense key={stream.label} fallback={<><dt>{stream.label}</dt><dd>streaming…</dd></>}>
          <StreamedRow label={stream.label} seconds={stream.seconds} />
        </Suspense>
      ))}
    </dl>
  );
}

async function StreamedRow({ label, seconds }: { label: string; seconds: number }) {
  await connection();
  let detail: string;
  try {
    const took = await sleepQuery(seconds);
    detail = `${took} ms · flushed ${new Date().toISOString().slice(11, 23)} UTC`;
  } catch (error) {
    detail = `error: ${error instanceof Error ? error.message : String(error)}`;
  }

  return <><dt>{label}</dt><dd>{detail}</dd></>;
}

function Stat({ label, value, unit, off }: { label: string; value: number | null; unit?: string; off?: string }) {
  return (
    <div className="stat">
      <div className="label">{label}</div>
      {value === null
        ? <div className="value off">{off}</div>
        : <div className="value">{value}{unit && <span className="unit">{unit}</span>}</div>}
    </div>
  );
}

function GridShell() {
  return (
    <section className="grid">
      {["request", "db round trip", "cache round trip", "memory (rss)", "uptime", "visits"].map((label) => (
        <div className="stat" key={label}><div className="label">{label}</div><div className="value off">…</div></div>
      ))}
    </section>
  );
}
