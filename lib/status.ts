import "server-only";

import os from "node:os";
import { Pool } from "pg";
import { createClient } from "redis";
import nextPackage from "next/package.json";
import site from "@/site.json";

type Redis = ReturnType<typeof createClient>;

const globals = globalThis as unknown as { demoPool?: Pool; demoRedis?: Promise<Redis>; demoTableReady?: boolean };

// Laravel Cloud sets DATABASE_URL and REDIS_URL when you attach a database or cache.
export const hasDatabase = () => Boolean(process.env.DATABASE_URL);
export const hasCache = () => Boolean(process.env.REDIS_URL);

export function pool(): Pool {
  const connectionString = process.env.DATABASE_URL!;
  // Cloud's DATABASE_URL has no sslmode, and node-postgres only uses TLS when asked. Its certificate
  // doesn't list the *.pg.laravel.cloud hostname, so encrypt without verifying, like libpq's sslmode=require...
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(connectionString);
  globals.demoPool ??= new Pool({ connectionString, ssl: local ? false : { rejectUnauthorized: false }, max: 5 });
  return globals.demoPool;
}

function redis(): Promise<Redis> {
  const url = process.env.REDIS_URL!;
  // node-redis sends no TLS SNI for rediss:// URLs, and Cloud's Valkey resets the connection without it...
  const socket = url.startsWith("rediss://") ? { tls: true as const, servername: new URL(url).hostname } : undefined;
  globals.demoRedis ??= createClient({ url, socket })
    .on("error", () => {})
    .connect() as Promise<Redis>;
  return globals.demoRedis;
}

export type Status = {
  app: string;
  framework: "Next.js";
  framework_version: string;
  language: "javascript";
  runtime_version: string;
  environment: string;
  commit: string;
  instance: string;
  uptime_s: number;
  memory_rss_mb: number;
  database: string;
  cache: string;
  timings_ms: { request: number; db: number | null; cache: number | null };
  visits: number | null;
  errors?: string[];
};

export const nextVersion = nextPackage.version;
export const nodeVersion = process.versions.node;

export function footer() {
  return {
    env: process.env.LARAVEL_CLOUD_ENV_NAME ?? "local",
    commit: (process.env.LARAVEL_CLOUD_COMMIT_SHA ?? "local").slice(0, 7),
    host: os.hostname(),
  };
}

export async function collect(): Promise<Status> {
  const begin = performance.now();
  const errors: string[] = [];

  const empty: readonly [number | null, number | null] = [null, null];
  const [visits, dbMs] = hasDatabase() ? await attempt("db", errors, recordVisit, empty) : empty;
  const cacheMs = hasCache() ? await attempt("cache", errors, roundTrip, null) : null;

  const status: Status = {
    app: site.repo,
    framework: "Next.js",
    framework_version: nextVersion,
    language: "javascript",
    runtime_version: nodeVersion,
    environment: footer().env,
    commit: footer().commit,
    instance: os.hostname(),
    uptime_s: Math.floor(process.uptime()),
    memory_rss_mb: round(process.memoryUsage().rss / 1048576),
    database: hasDatabase() ? "attached" : "not attached",
    cache: hasCache() ? "attached" : "not attached",
    timings_ms: { request: 0, db: dbMs, cache: cacheMs },
    visits,
  };
  if (errors.length) status.errors = errors;
  status.timings_ms.request = ms(begin);

  return status;
}

async function recordVisit(): Promise<readonly [number | null, number | null]> {
  await ensureTable();
  const begin = performance.now();

  await pool().query("insert into visits default values");
  const { rows } = await pool().query<{ count: string }>("select count(*) from visits");

  return [Number(rows[0].count), ms(begin)] as const;
}

async function roundTrip(): Promise<number> {
  const client = await redis();
  const begin = performance.now();
  const key = `${process.env.DEMO_KEY_PREFIX ?? "nextjs:"}ping`;

  await client.set(key, String(process.hrtime.bigint()), { EX: 60 });
  await client.get(key);

  return ms(begin);
}

export async function sleepQuery(seconds: number): Promise<number> {
  const begin = performance.now();
  await pool().query("select pg_sleep($1)", [seconds]);
  return ms(begin);
}

async function ensureTable() {
  if (globals.demoTableReady) return;
  await pool().query(
    "create table if not exists visits (id bigserial primary key, created_at timestamptz not null default now())",
  );
  globals.demoTableReady = true;
}

async function attempt<T>(what: string, errors: string[], fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    errors.push(`${what}: ${error instanceof Error ? error.message : String(error)}`);
    return fallback;
  }
}

export function ms(begin: number): number {
  return round(performance.now() - begin);
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
