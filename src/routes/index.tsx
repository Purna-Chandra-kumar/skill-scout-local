import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkillLink AI — Find Verified Local Service Pros Instantly" },
      {
        name: "description",
        content:
          "SkillLink AI matches you with verified electricians, plumbers, carpenters, painters and more nearby using AI ranking on distance, price, rating and availability.",
      },
      { property: "og:title", content: "SkillLink AI — Intelligent Hyperlocal Service Marketplace" },
      {
        property: "og:description",
        content:
          "Describe what you need in plain language. SkillLink AI finds the best verified professional near you in seconds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  {
    icon: Bot,
    title: "AI matching",
    body: "Say “find me an electrician near MVP Colony” and get a ranked shortlist instantly.",
  },
  {
    icon: BadgeCheck,
    title: "Verified pros",
    body: "Every professional is identity-checked with certificates and real customer reviews.",
  },
  {
    icon: Clock,
    title: "Emergency priority",
    body: "Urgent job? We detect urgency and surface pros who can reach you fastest.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payments",
    body: "Transparent pricing, tracked bookings and protected payments end to end.",
  },
];

const CATEGORIES = [
  "Electrician",
  "Plumber",
  "Carpenter",
  "Painter",
  "AC Technician",
  "Mechanic",
  "Tutor",
  "House Cleaner",
];

function Landing() {
  return (
    <div className="min-h-screen">
      <header className="bg-background/80 sticky top-0 z-30 border-b backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link to="/auth">Sign in</Link>
            </Button>
            <Button asChild>
              <Link to="/auth" search={{ mode: "register" }}>
                Get started
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="bg-secondary-soft text-secondary-foreground inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
              <Sparkles className="size-3.5" /> AI-powered hyperlocal marketplace
            </span>
            <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
              Find a trusted local pro in{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: "var(--gradient-brand)" }}
              >
                under a minute
              </span>
            </h1>
            <p className="text-muted-foreground mt-5 text-lg">
              SkillLink AI understands what you need, where you are and how urgent it is — then
              ranks verified professionals by distance, price, experience, rating and availability.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link to="/auth" search={{ mode: "register" }}>
                  Book a service <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/auth" search={{ mode: "register", tab: "worker" }}>
                  Join as a professional
                </Link>
              </Button>
            </div>
            <div className="text-muted-foreground mt-8 flex flex-wrap items-center gap-6 text-sm">
              <span className="flex items-center gap-2">
                <Star className="fill-warning text-warning size-4" /> 4.8 average rating
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="size-4" /> 10+ service categories
              </span>
            </div>
          </div>

          <Card className="shadow-card border-none">
            <CardContent className="space-y-4 p-6">
              <p className="text-muted-foreground text-sm font-medium">You ask</p>
              <div className="bg-muted rounded-2xl px-4 py-3 text-sm">
                “My geyser is leaking, I need a plumber near Dwaraka Nagar today.”
              </div>
              <p className="text-muted-foreground text-sm font-medium">SkillLink AI replies</p>
              <div className="border-primary/20 bg-primary-soft/60 space-y-3 rounded-2xl border p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">Suresh Naidu</p>
                  <span className="bg-secondary text-secondary-foreground rounded-full px-2 py-0.5 text-xs font-semibold">
                    Best match
                  </span>
                </div>
                <div className="text-muted-foreground grid grid-cols-2 gap-y-1 text-sm">
                  <span>1.2 km away</span>
                  <span>₹300 / hour</span>
                  <span>6 yrs experience</span>
                  <span>4.7 ★ (98)</span>
                </div>
                <p className="text-secondary-foreground bg-secondary-soft inline-flex rounded-full px-2 py-0.5 text-xs font-semibold">
                  Available now
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="bg-card border-y py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-bold tracking-tight">Why SkillLink AI</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-background rounded-2xl border p-5">
                <span className="bg-primary-soft text-primary flex size-10 items-center justify-center rounded-xl">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="text-muted-foreground mt-1 text-sm">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-bold tracking-tight">Popular categories</h2>
        <div className="mt-6 flex flex-wrap gap-3">
          {CATEGORIES.map((c) => (
            <span key={c} className="bg-card rounded-full border px-4 py-2 text-sm font-medium">
              {c}
            </span>
          ))}
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="text-muted-foreground mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm sm:flex-row">
          <Logo />
          <p>© {new Date().getFullYear()} SkillLink AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
