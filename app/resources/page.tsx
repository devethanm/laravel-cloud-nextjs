import type { Metadata } from "next";
import { Bar, Footer } from "../chrome";
import { CopyButton } from "../copy-button";
import site from "@/site.json";

export const metadata: Metadata = { title: "Resources" };

const MCP_COMMAND = "claude mcp add --transport http laravel-cloud https://cloud.laravel.com/mcp";

export default function Resources() {
  return (
    <>
      <Bar tab="resources" />

      <div className="head">
        <h1>Deploy your own</h1>
        <div className="meta"><span>about 5 minutes</span></div>
      </div>

      <section className="panel">
        <div className="panel-head"><span className="label">1 · Copy the repository</span><span className="note"><a href={site.repo_url}>open on GitHub</a></span></div>
        <div className="panel-body"><p>Click <b>Use this template</b> on GitHub to create your own copy of <code>{site.repo_url}</code>.</p></div>
      </section>

      <section className="panel">
        <div className="panel-head"><span className="label">2 · Connect the Laravel Cloud MCP</span><span className="note"><a href="https://laravel.com/cloud/docs/mcp-server">setup guide</a></span></div>
        <div className="panel-body">
          <p>Add the Laravel Cloud MCP server to Claude, Cursor or any MCP client and authorize it for your organization. In Claude Code:</p>
          <div className="copy"><pre id="mcp">{MCP_COMMAND}</pre><CopyButton target="mcp" /></div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head"><span className="label">3 · Paste this prompt</span><span className="note">fill in your GitHub username</span></div>
        <div className="panel-body"><div className="copy"><pre id="prompt">{site.prompt}</pre><CopyButton target="prompt" /></div></div>
      </section>

      <section className="panel">
        <div className="panel-head"><span className="label">Docs</span></div>
        <div className="panel-body">
          <ul className="links">
            {site.docs.map((doc) => <li key={doc.url}><a href={doc.url}>{doc.label}</a><span>{doc.note}</span></li>)}
          </ul>
        </div>
      </section>

      <Footer />
    </>
  );
}
