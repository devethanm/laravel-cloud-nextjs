import { connection } from "next/server";
import { Suspense } from "react";
import { footer } from "@/lib/status";
import site from "@/site.json";

type Tab = "home" | "performance" | "resources";

const TABS: [Tab, string, string][] = [
  ["home", "/", "Home"],
  ["performance", "/performance", "Performance"],
  ["resources", "/resources", "Resources"],
];

export function Bar({ tab }: { tab: Tab }) {
  return (
    <header className="bar">
      <a className="brand" href="/"><img src="/icon.svg" alt="" />{site.repo}</a>
      <nav className="tabs">
        {TABS.map(([key, href, label]) => (
          <a key={key} href={href} aria-current={key === tab ? "page" : undefined}>{label}</a>
        ))}
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <Suspense fallback={<span>…</span>}>
        <Where />
      </Suspense>
      <a href={site.repo_url}>source on GitHub</a>
    </footer>
  );
}

async function Where() {
  await connection();
  const { env, commit, host } = footer();
  return <span>{env}@{commit} · {host}</span>;
}
