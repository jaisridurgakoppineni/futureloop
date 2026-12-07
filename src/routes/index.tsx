import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, FileBadge2, Handshake, Lightbulb, Recycle, ScanLine, Store } from "lucide-react";

import { PublicLayout } from "@/components/fl/public-layout";
import { Button } from "@/components/ui/button";
import heroAsset from "@/assets/hero.jpg.asset.json";
import { pageHead, SITE } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => pageHead("Give Your Products a Second Life", SITE.description),
  component: Home,
});

const STEPS = [
  { title: "Upload your product", text: "Add a photo of the item you no longer use." },
  { title: "Enter product details", text: "Tell us its age, condition and any damage." },
  { title: "Analyse product condition", text: "See a clear summary built from your details." },
  { title: "Compare available options", text: "Sell, repair, donate, recycle, upcycle or rent, scored side by side." },
  { title: "Receive a smart recommendation", text: "Get the best-scoring next step, with the reasons." },
  { title: "Take action and track history", text: "Act on it and keep every record in the product's Passport." },
];

const FEATURES = [
  { icon: ScanLine, title: "AI-assisted Product Scanner", text: "Register a product with a photo and a short form. Assessments are labelled manual until an AI service is connected." },
  { icon: BarChart3, title: "FutureScore Decision Engine", text: "A transparent score out of 100 for each option, with the weights and assumptions shown." },
  { icon: Lightbulb, title: "Smart Recommendations", text: "Plain-language reasons, the likely financial outcome and the alternatives worth considering." },
  { icon: FileBadge2, title: "Digital Product Passport", text: "Warranty, service, repair and ownership history in one shareable record with a QR code." },
  { icon: Store, title: "Marketplace", text: "List products for sale, donation or rent, and browse what others are passing on." },
  { icon: Handshake, title: "Repair and Recycling Connections", text: "Find repair shops, donation centres and recyclers, and keep track of your requests." },
];

function Home() {
  return (
    <PublicLayout>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-20">
        <div className="fl-rise">
          <p className="inline-flex items-center gap-2 rounded-full bg-leaf px-3 py-1 text-xs font-semibold text-leaf-foreground">
            <Recycle className="size-3.5" /> Product lifecycle decisions, made simple
          </p>
          <h1 className="mt-5 text-4xl leading-[1.05] font-semibold text-foreground sm:text-5xl lg:text-6xl">Give Your Products a Second Life.</h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">Discover smarter ways to sell, repair, donate or recycle products you no longer use.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/signup">
                Get Started <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/scanner">
                <ScanLine /> Scan a Product
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link to="/marketplace">Explore Marketplace</Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">No account needed to try the scanner. Guest data stays on your device.</p>
        </div>
        <div className="fl-rise overflow-hidden rounded-3xl border border-border shadow-lift">
          <img src={heroAsset.url} alt="A laptop, phone, shirt, armchair, plant and study table connected by a loop of arrows" width={1280} height={960} fetchPriority="high" className="aspect-4/3 w-full object-cover" />
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 bg-surface py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-3xl font-semibold">How It Works</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">Six steps from "what do I do with this?" to a decision you can act on.</p>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="fl-card p-5">
                <span className="font-display text-sm font-semibold text-primary">Step {index + 1}</span>
                <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-semibold">Everything a product needs for its next chapter</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <article key={title} className="fl-card p-6 transition-shadow hover:shadow-lift">
              <span className="flex size-11 items-center justify-center rounded-xl bg-leaf text-leaf-foreground">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-3xl font-semibold">Why extending product life matters</h2>
            <p className="mt-3 text-primary-foreground/85">
              Most of a product's environmental cost is spent before you ever switch it on. Every extra year of use, whether through repair, resale or donation, spreads that cost further and keeps one more item out of the waste stream.
            </p>
            <p className="mt-3 text-primary-foreground/85">Your Impact Dashboard counts the products you have repaired, passed on or recycled, and shows how each estimate is calculated.</p>
            <Button asChild variant="secondary" size="lg" className="mt-6">
              <Link to="/impact">See the Impact Dashboard</Link>
            </Button>
          </div>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-primary-foreground/10 p-6">
              <dt className="text-sm text-primary-foreground/80">E-waste generated worldwide in 2022</dt>
              <dd className="mt-1 font-display text-4xl font-semibold">62 million tonnes</dd>
            </div>
            <div className="rounded-2xl bg-primary-foreground/10 p-6">
              <dt className="text-sm text-primary-foreground/80">Documented as properly collected and recycled</dt>
              <dd className="mt-1 font-display text-4xl font-semibold">22.3%</dd>
            </div>
            <p className="text-xs text-primary-foreground/70 sm:col-span-2">Source: Global E-waste Monitor 2024 (UNITAR and ITU).</p>
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
        <h2 className="text-3xl font-semibold">Got something gathering dust?</h2>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">Scan it now and see which option scores best in a couple of minutes.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link to="/scanner">Scan a Product</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/signup">Create a free account</Link>
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
}
