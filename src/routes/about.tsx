import { createFileRoute, Link } from "@tanstack/react-router";
import { Eye, Mail, Target } from "lucide-react";

import { PublicLayout } from "@/components/fl/public-layout";
import { Button } from "@/components/ui/button";
import { pageHead, SITE } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () => pageHead("About Us", "What FutureLoop is, why it was created, and our mission to extend product life through reuse, repair, resale and recycling."),
  component: About,
});

function About() {
  return (
    <PublicLayout>
      <section className="bg-surface py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-primary">About FutureLoop</p>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Every useful product deserves another opportunity.</h1>
          <p className="mt-5 text-lg text-muted-foreground">
            FutureLoop is a product lifecycle platform that helps people make better decisions about the things they no longer use. Add a phone, laptop, table, book or appliance, and FutureLoop compares six next steps for it: sell, repair, donate, recycle, upcycle or rent.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-4 py-16 sm:px-6 md:grid-cols-2">
        <article className="fl-card p-6">
          <h2 className="text-xl font-semibold">Why FutureLoop was created</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Most homes have a drawer of old phones, a laptop that "just needs a battery" and furniture nobody uses. Deciding what to do with each one takes effort, so the easy answer is to leave it or throw it away. We built FutureLoop to make the better answer the easy one.
          </p>
        </article>
        <article className="fl-card p-6">
          <h2 className="text-xl font-semibold">The problem: unused products and unnecessary waste</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Products are discarded while they still have years of use left, repairable items are replaced because the repair looks uncertain, and items that really are at the end of their life often miss proper recycling. The result is wasted money, wasted materials and avoidable waste.
          </p>
        </article>
        <article className="fl-card p-6 md:col-span-2">
          <h2 className="text-xl font-semibold">Our solution</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            FutureLoop turns a few details about a product into a FutureScore for each option, weighing financial benefit, feasibility, environmental benefit and convenience. You see the reasoning and the assumptions, not just an answer. A digital Product Passport then keeps warranty, service, repair and ownership history together, so the next owner can trust what they are getting.
          </p>
        </article>
        <article className="fl-card bg-leaf p-6">
          <Target className="size-6 text-primary" />
          <h2 className="mt-3 text-xl font-semibold">Our mission</h2>
          <p className="mt-2 text-leaf-foreground">To help people extend product life and make smarter decisions about reuse, repair, resale and recycling.</p>
        </article>
        <article className="fl-card bg-leaf p-6">
          <Eye className="size-6 text-primary" />
          <h2 className="mt-3 text-xl font-semibold">Our vision</h2>
          <p className="mt-2 text-leaf-foreground">To create a world where every useful product gets another opportunity.</p>
        </article>
      </section>

      <section id="contact" className="scroll-mt-20 border-t border-border py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-semibold">Contact</h2>
          <p className="mt-2 text-muted-foreground">Questions, partnership ideas or feedback on the prototype? We would like to hear from you.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <a href={`mailto:${SITE.contactEmail}`}>
                <Mail /> {SITE.contactEmail}
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/scanner">Try the scanner</Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
