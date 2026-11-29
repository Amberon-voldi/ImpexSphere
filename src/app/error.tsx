"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Shown if a page fails to render, instead of a broken screen. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <section className="section" style={{ textAlign: "center" }}>
      <div className="container" style={{ maxWidth: 560 }}>
        <div className="msg-empty-ic" style={{ margin: "0 auto 20px" }}>!</div>
        <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)" }}>Something went wrong.</h1>
        <p className="lead" style={{ margin: "0 auto 26px" }}>This page couldn&apos;t load just now. It&apos;s usually temporary, so please try again.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn btn-gold" onClick={reset}>Try again</button>
          <Link href="/" className="btn">Go home</Link>
        </div>
        {error.digest && <p className="fine" style={{ marginTop: 20 }}>Reference: {error.digest}</p>}
      </div>
    </section>
  );
}
