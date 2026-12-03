"use client";

import { useState } from "react";

export function CopyButton({ target }: { target: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(document.getElementById(target)?.innerText ?? "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return <button type="button" onClick={copy}>{copied ? "Copied" : "Copy"}</button>;
}
