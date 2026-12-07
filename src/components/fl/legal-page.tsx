import type { ReactNode } from "react";

import { PublicLayout } from "./public-layout";

export function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: { heading: string; body: ReactNode }[] }) {
  return (
    <PublicLayout>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-semibold">{title}</h1>
        <p className="mt-3 text-muted-foreground">{intro}</p>
        <p className="mt-3 rounded-lg bg-warning px-4 py-3 text-sm text-warning-foreground">FutureLoop is a prototype. This page is a plain-language summary, not a reviewed legal document.</p>
        {sections.map((s) => (
          <section key={s.heading} className="mt-8">
            <h2 className="text-xl font-semibold">{s.heading}</h2>
            <div className="mt-2 space-y-2 text-sm text-muted-foreground">{s.body}</div>
          </section>
        ))}
      </article>
    </PublicLayout>
  );
}
