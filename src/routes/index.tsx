import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Brush,
  Car,
  Hammer,
  MapPin,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Snowflake,
  Sparkles,
  SprayCan,
  Star,
  Timer,
  Zap,
  Droplets,
} from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkillLink AI — Find Trusted Skilled Workers Near You" },
      {
        name: "description",
        content:
          "Book verified plumbers, electricians, painters, carpenters, AC technicians and cleaners near you. Real ratings, live chat and fast response on SkillLink AI.",
      },
      { property: "og:title", content: "SkillLink AI — Find Trusted Skilled Workers Near You" },
      {
        property: "og:description",
        content:
          "Search verified local professionals by location, compare ratings and book instantly.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const CATEGORIES = [
  { name: "Plumber", icon: Droplets, jobs: "1.2k jobs" },
  { name: "Electrician", icon: Zap, jobs: "980 jobs" },
  { name: "Painter", icon: Brush, jobs: "640 jobs" },
  { name: "Carpenter", icon: Hammer, jobs: "520 jobs" },
  { name: "AC Repair", icon: Snowflake, jobs: "870 jobs" },
  { name: "Cleaning", icon: SprayCan, jobs: "1.5k jobs" },
  { name: "Mechanic", icon: Car, jobs: "410 jobs" },
];

const TOP_WORKERS = [
  { name: "Suresh Naidu", role: "Plumber", rating: 4.9, jobs: 312, area: "Dwaraka Nagar", price: "₹300/hr" },
  { name: "Anil Kumar", role: "Electrician", rating: 4.8, jobs: 268, area: "MVP Colony", price: "₹350/hr" },
  { name: "Ravi Teja", role: "AC Technician", rating: 4.8, jobs: 190, area: "Gajuwaka", price: "₹450/hr" },
  { name: "Lakshmi Devi", role: "House Cleaner", rating: 4.9, jobs: 405, area: "Seethammadhara", price: "₹250/hr" },
];

const REASONS = [
  { icon: BadgeCheck, title: "Verified workers", body: "Identity and skill checks before anyone joins the platform." },
  { icon: Star, title: "Real ratings", body: "Reviews come only from customers with completed bookings." },
  { icon: MessageSquare, title: "Live chat", body: "Talk to a professional before you confirm the job." },
  { icon: MapPin, title: "Nearby workers", body: "Location-aware results sorted by real distance from you." },
  { icon: Timer, title: "Fast response", body: "Most professionals respond within 10 minutes." },
  { icon: ShieldCheck, title: "Customer reviews", body: "Transparent pricing and protected, tracked payments." },
];

const REVIEWS = [
  { name: "Priya S.", text: "Booked an electrician at 9pm and he arrived in 25 minutes. Brilliant.", role: "Customer" },
  { name: "Karthik R.", text: "The ratings are honest. I finally found a painter I trust.", role: "Customer" },
  { name: "Meena V.", text: "As a worker, SkillLink brings me steady jobs every single week.", role: "Professional" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};

function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ staggerChildren: 0.08 }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

function Landing() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [where, setWhere] = useState("");

  function search() {
    navigate({ to: "/auth", search: { mode: "login", tab: "customer" } });
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-background/85 sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Logo />
          <nav className="text-muted-foreground hidden items-center gap-7 text-sm font-medium md:flex">
            <a href="#categories" className="hover:text-primary transition-colors">Categories</a>
            <a href="#workers" className="hover:text-primary transition-colors">Top rated</a>
            <a href="#why" className="hover:text-primary transition-colors">Why us</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
              <Link to="/auth" search={{ mode: "login", tab: "customer" }}>Customer login</Link>
            </Button>
            <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
              <Link to="/auth" search={{ mode: "login", tab: "worker" }}>Worker login</Link>
            </Button>
            <Button size="sm" className="btn-gradient" asChild>
              <Link to="/auth" search={{ mode: "register", tab: "customer" }}>Create account</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden" style={{ backgroundImage: "var(--gradient-hero)" }}>
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full opacity-30 blur-3xl"
          style={{ backgroundColor: "var(--accent)" }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="text-primary-foreground/90 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold backdrop-blur">
              <Sparkles className="size-3.5" /> AI-powered hyperlocal marketplace
            </span>
            <h1 className="text-primary-foreground mt-6 text-4xl leading-[1.1] font-bold tracking-tight sm:text-6xl">
              Find Trusted Skilled Workers Near You
            </h1>
            <p className="text-primary-foreground/75 mx-auto mt-5 max-w-2xl text-base sm:text-lg">
              Verified plumbers, electricians, painters and more — matched to your location, budget
              and urgency in seconds.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="bg-background/95 mx-auto mt-10 grid max-w-3xl gap-3 rounded-3xl p-3 shadow-2xl backdrop-blur sm:grid-cols-[1.3fr_1fr_auto]"
          >
            <div className="relative">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What service do you need?"
                className="h-12 rounded-2xl border-transparent bg-muted/60 pl-9"
              />
            </div>
            <div className="relative">
              <MapPin className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                value={where}
                onChange={(e) => setWhere(e.target.value)}
                placeholder="Your location"
                className="h-12 rounded-2xl border-transparent bg-muted/60 pl-9"
              />
            </div>
            <Button onClick={search} className="btn-gradient h-12 rounded-2xl px-7">
              Search <ArrowRight className="size-4" />
            </Button>
          </motion.div>

          <div className="text-primary-foreground/70 mt-8 flex flex-wrap items-center justify-center gap-6 text-sm">
            <span className="flex items-center gap-2"><Star className="size-4 fill-current" /> 4.8 average rating</span>
            <span className="flex items-center gap-2"><BadgeCheck className="size-4" /> 100% verified pros</span>
            <span className="flex items-center gap-2"><Timer className="size-4" /> 10 min avg response</span>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <Section className="mx-auto max-w-6xl px-4 py-16" >
        <div id="categories" className="scroll-mt-20">
          <motion.h2 variants={fadeUp} className="text-2xl font-bold tracking-tight sm:text-3xl">
            Popular categories
          </motion.h2>
          <motion.p variants={fadeUp} className="text-muted-foreground mt-2">
            Browse the services people book most in your city.
          </motion.p>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {CATEGORIES.map((c) => (
              <motion.div key={c.name} variants={fadeUp}>
                <Link
                  to="/auth"
                  search={{ mode: "login", tab: "customer" }}
                  className="bg-card card-lift block rounded-2xl border p-5"
                >
                  <span className="bg-primary-soft text-primary flex size-11 items-center justify-center rounded-xl">
                    <c.icon className="size-5" />
                  </span>
                  <p className="mt-4 font-semibold">{c.name}</p>
                  <p className="text-muted-foreground text-xs">{c.jobs} completed</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* TOP RATED */}
      <Section className="bg-card border-y py-16">
        <div id="workers" className="mx-auto max-w-6xl scroll-mt-20 px-4">
          <motion.h2 variants={fadeUp} className="text-2xl font-bold tracking-tight sm:text-3xl">
            Top rated workers
          </motion.h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TOP_WORKERS.map((w) => (
              <motion.article
                key={w.name}
                variants={fadeUp}
                className="bg-background card-lift rounded-2xl border p-5"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="text-primary-foreground flex size-12 items-center justify-center rounded-full text-sm font-bold"
                    style={{ backgroundImage: "var(--gradient-brand)" }}
                  >
                    {w.name.split(" ").map((p) => p[0]).join("")}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{w.name}</p>
                    <p className="text-muted-foreground text-xs">{w.role}</p>
                  </div>
                </div>
                <div className="text-muted-foreground mt-4 space-y-1.5 text-sm">
                  <p className="text-foreground flex items-center gap-1.5 font-medium">
                    <Star className="fill-warning text-warning size-4" /> {w.rating}
                    <span className="text-muted-foreground font-normal">({w.jobs} jobs)</span>
                  </p>
                  <p className="flex items-center gap-1.5"><MapPin className="size-3.5" /> {w.area}</p>
                  <p className="text-foreground font-semibold">{w.price}</p>
                </div>
                <Button variant="outline" size="sm" className="mt-4 w-full" asChild>
                  <Link to="/auth" search={{ mode: "login", tab: "customer" }}>View profile</Link>
                </Button>
              </motion.article>
            ))}
          </div>
        </div>
      </Section>

      {/* WHY */}
      <Section className="mx-auto max-w-6xl px-4 py-16">
        <div id="why" className="scroll-mt-20">
          <motion.h2 variants={fadeUp} className="text-2xl font-bold tracking-tight sm:text-3xl">
            Why choose SkillLink AI
          </motion.h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {REASONS.map((r) => (
              <motion.div key={r.title} variants={fadeUp} className="bg-card card-lift rounded-2xl border p-6">
                <span className="bg-primary-soft text-primary flex size-11 items-center justify-center rounded-xl">
                  <r.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold">{r.title}</h3>
                <p className="text-muted-foreground mt-1.5 text-sm">{r.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* REVIEWS */}
      <Section className="bg-card border-y py-16">
        <div className="mx-auto max-w-6xl px-4">
          <motion.h2 variants={fadeUp} className="text-2xl font-bold tracking-tight sm:text-3xl">
            Customer reviews
          </motion.h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {REVIEWS.map((r) => (
              <motion.blockquote key={r.name} variants={fadeUp} className="bg-background rounded-2xl border p-6">
                <div className="text-warning flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-4 fill-current" />
                  ))}
                </div>
                <p className="mt-3 text-sm">“{r.text}”</p>
                <footer className="text-muted-foreground mt-4 text-xs font-medium">
                  {r.name} · {r.role}
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </Section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div
          className="relative overflow-hidden rounded-3xl px-6 py-14 text-center"
          style={{ backgroundImage: "var(--gradient-hero)" }}
        >
          <h2 className="text-primary-foreground text-3xl font-bold tracking-tight">
            Ready to get the job done?
          </h2>
          <p className="text-primary-foreground/75 mx-auto mt-3 max-w-xl">
            Join thousands of customers and professionals already working together on SkillLink AI.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" className="bg-background text-primary hover:bg-background/90" asChild>
              <Link to="/auth" search={{ mode: "register", tab: "customer" }}>Book a service</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-primary-foreground border-white/40 bg-transparent hover:bg-white/10"
              asChild
            >
              <Link to="/auth" search={{ mode: "register", tab: "worker" }}>Join as a professional</Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="bg-card border-t">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="text-muted-foreground mt-3 text-sm">
              The intelligent hyperlocal marketplace connecting you with verified professionals.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold">Services</p>
            <ul className="text-muted-foreground mt-3 space-y-2 text-sm">
              {CATEGORIES.slice(0, 5).map((c) => <li key={c.name}>{c.name}</li>)}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold">Company</p>
            <ul className="text-muted-foreground mt-3 space-y-2 text-sm">
              <li>About us</li>
              <li>How it works</li>
              <li>Careers</li>
              <li>Contact</li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold">Get started</p>
            <div className="mt-3 flex flex-col gap-2">
              <Button size="sm" className="btn-gradient" asChild>
                <Link to="/auth" search={{ mode: "register", tab: "customer" }}>Create account</Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link to="/auth" search={{ mode: "login", tab: "worker" }}>Worker login</Link>
              </Button>
            </div>
            <p className="text-muted-foreground mt-4 flex items-center gap-2 text-xs">
              <Send className="size-3.5" /> support@skilllink.ai
            </p>
          </div>
        </div>
        <div className="text-muted-foreground border-t px-4 py-6 text-center text-xs">
          © {new Date().getFullYear()} SkillLink AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
