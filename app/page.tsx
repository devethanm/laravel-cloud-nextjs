import { Bar, Footer } from "./chrome";
import { nextVersion, nodeVersion } from "@/lib/status";
import site from "@/site.json";

export default function Home() {
  return (
    <>
      <Bar tab="home" />

      <section className="hero">
        <div>
          <h1>{site.title}</h1>
          <p>{site.tagline} Deploy your own copy in a few minutes.</p>
          <div className="actions">
            <a className="btn solid" href="/resources">Deploy your own</a>
            <a className="btn" href={site.repo_url}>View source</a>
          </div>
        </div>
        <div className="mark"><img src="/icon.svg" alt={site.name} /></div>
      </section>

      <dl className="facts">
        <div><dt className="label">Runtime</dt><dd>Node.js {nodeVersion} · Next.js {nextVersion}</dd></div>
        {site.facts.map((fact) => (
          <div key={fact.label}><dt className="label">{fact.label}</dt><dd>{fact.value}</dd></div>
        ))}
      </dl>

      <Footer />
    </>
  );
}
