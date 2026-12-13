"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Backpack,
  BadgeCheck,
  Book,
  Calculator,
  ChevronRight,
  MapPin,
  Notebook,
  Package,
  Pause,
  Play,
  Repeat,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { useMediaQuery } from "@mui/material";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import { Suspense } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { LoadingState } from "@/components/LoadingState";
import { FeaturedProducts } from "@/components/FeaturedProducts";
import { TrendingProducts } from "@/components/TrendingProducts";
import { ClientSafeIcon } from "@/components/ClientSafeIcon";
import { useAuth } from "@/contexts/AuthContext";

const listings = [
  { title: "Engineering Mathematics I", course: "MAT 101", price: "Ksh 850", condition: "Good", campus: "UoN Main" },
  { title: "Organic Chemistry, 8th Ed.", course: "CHE 201", price: "Ksh 1,200", condition: "Like New", campus: "KU Science" },
  { title: "Introduction to Economics", course: "ECO 101", price: "Ksh 600", condition: "Fair", campus: "Strathmore" },
  { title: "African History & Politics", course: "HIS 301", price: "Ksh 450", condition: "Good", campus: "UoN Chiromo" },
  { title: "Computer Science Fundamentals", course: "CCS 101", price: "Ksh 950", condition: "Like New", campus: "JKUAT" },
  { title: "Business Statistics", course: "STA 102", price: "Ksh 700", condition: "Good", campus: "KU Business" },
  { title: "Medical Biochemistry", course: "MED 201", price: "Ksh 1,400", condition: "Good", campus: "UoN Medicine" },
  { title: "Principles of Management", course: "MGT 101", price: "Ksh 550", condition: "Fair", campus: "Strathmore CBD" },
  { title: "Cell Biology & Genetics", course: "BIO 211", price: "Ksh 800", condition: "Like New", campus: "KU Kitui" },
  { title: "Financial Accounting I", course: "ACC 201", price: "Ksh 650", condition: "Good", campus: "Strathmore" },
];

const conditionStyle: Record<string, string> = {
  "Like New": "bg-primary/10 text-primary",
  "Good": "bg-accent/10 text-accent-foreground",
  "Fair": "bg-muted text-muted-foreground",
};

const ProductsSection = () => {
  return (
    <>
      <section className="container mx-auto px-4 py-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Curated picks
            </div>
            <h2 className="mt-4 text-3xl font-semibold text-foreground md:text-4xl font-display">
              Featured listings, ready to go
            </h2>
            <p className="mt-2 text-muted-foreground md:max-w-2xl">
              Handpicked course materials with verified sellers and fast campus pickup.
            </p>
          </div>
          <Button variant="outline" className="border-border" asChild>
            <Link href="/product">
              View All <ClientSafeIcon icon={ArrowUpRight} className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="mt-8">
          <FeaturedProducts />
        </div>
      </section>

      <section className="container mx-auto px-4 pb-20">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Trending now
            </div>
            <h2 className="mt-4 text-3xl font-semibold text-foreground md:text-4xl font-display">
              What the campus is buying
            </h2>
            <p className="mt-2 text-muted-foreground md:max-w-2xl">
              The most in-demand materials this week across Kenyan campuses.
            </p>
          </div>
          <Button variant="outline" className="border-border" asChild>
            <Link href="/product">
              Explore More <ClientSafeIcon icon={ChevronRight} className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="mt-8">
          <TrendingProducts />
        </div>
      </section>
    </>
  );
};

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [tickerPaused, setTickerPaused] = React.useState(false);
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const stats = [
    { label: "Active listings", value: "18k+", icon: Package },
    { label: "Universities", value: "7", icon: MapPin },
    { label: "Avg. sell time", value: "2.4 days", icon: Zap },
    { label: "Student savings", value: "Ksh 24M+", icon: Wallet },
  ];

  const steps = [
    {
      title: "List it in minutes",
      description: "Upload photos, set a price, and choose a pickup spot on campus.",
      icon: Sparkles,
    },
    {
      title: "Meet safely on campus",
      description: "Connect with verified student sellers at familiar campus locations.",
      icon: ShieldCheck,
    },
    {
      title: "Pay with M-Pesa instantly",
      description: "Send or receive payment via M-Pesa the moment you agree on a price.",
      icon: Repeat,
    },
  ];

  const categories = [
    {
      title: "Textbooks & readers",
      description: "Latest editions, highlighted copies, and course bundles.",
      icon: Book,
    },
    {
      title: "Stationery studio",
      description: "Notebooks, planners, and premium pens.",
      icon: Notebook,
    },
    {
      title: "Calculators & tech",
      description: "Scientific and graphing calculators for every course.",
      icon: Calculator,
    },
    {
      title: "Student gear",
      description: "Backpacks, headphones, and campus essentials.",
      icon: Backpack,
    },
  ];

  const testimonials = [
    {
      quote:
        "Sold my calculus textbook the same afternoon. Buyer was also at UoN — we met at the main gate. Easy.",
      name: "Brian O.",
      detail: "Engineering, University of Nairobi",
    },
    {
      quote:
        "Paid with M-Pesa and picked up the book from Chiromo campus the next day. Way cheaper than the bookstore.",
      name: "Amina K.",
      detail: "Medicine, University of Nairobi",
    },
    {
      quote:
        "Listed my second-year notes and sold them in three days. Used the Ksh to buy lab equipment for third year.",
      name: "Daniel M.",
      detail: "Biology, Kenyatta University",
    },
  ];

  return (
    <div className="w-full bg-background">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-hero" aria-hidden="true" />
        <div className="absolute inset-0 noise-overlay" aria-hidden="true" />
        <div className="container mx-auto px-4 py-16 sm:px-6 md:px-12 lg:px-16 lg:py-24 relative">
          <div className="grid gap-10 lg:grid-cols-[1.1fr,0.9fr] lg:items-center">
            <div className="animate-rise">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                EasyMarket
                <ClientSafeIcon icon={BadgeCheck} className="h-4 w-4 text-primary" />
              </div>
              <h1 className="mt-6 text-4xl font-semibold leading-tight text-foreground sm:text-5xl lg:text-6xl font-display">
                Buy, sell, and study for less.
              </h1>
              <p className="mt-4 text-lg text-muted-foreground sm:text-xl">
                Trade textbooks and study materials with students at your university.
                Verified listings, campus pickup, and instant M-Pesa payments.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Button size="lg" className="w-full sm:w-auto" asChild>
                  <Link href="/product">
                    <ClientSafeIcon icon={ShoppingCart} className="mr-2 h-5 w-5" /> Browse Marketplace
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-border" asChild>
                  <Link href="/auth/signup">
                    <ClientSafeIcon icon={Users} className="mr-2 h-5 w-5" /> List for free
                  </Link>
                </Button>
              </div>
              <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {stats.map((stat, index) => (
                  <div
                    key={stat.label}
                    className={`card-surface rounded-2xl p-4 animate-rise stagger-${index + 1}`}
                  >
                    <ClientSafeIcon icon={stat.icon} className="h-5 w-5 text-primary" />
                    <div className="mt-3 text-xl font-semibold text-foreground">{stat.value}</div>
                    <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero right panel — animated listing ticker */}
            <div className="relative">
              <div className="card-surface relative rounded-3xl p-6 lg:p-8">
                <div className="absolute -right-10 -top-12 hidden h-32 w-32 rounded-full bg-primary/20 blur-3xl lg:block" aria-hidden="true" />
                <div className="absolute -left-16 bottom-0 hidden h-24 w-24 rounded-full bg-accent/30 blur-3xl lg:block" aria-hidden="true" />

                <div
                  className="listing-ticker-container rounded-2xl border border-border bg-background/60 h-[360px] sm:h-[420px]"
                  aria-labelledby="listing-preview-title"
                  role="region"
                >
                  <div className="flex items-center justify-between gap-3 px-4 pt-3">
                    <h2 id="listing-preview-title" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground font-display">
                      Listing preview
                    </h2>
                    {!prefersReducedMotion && (
                      <button
                        type="button"
                        aria-pressed={tickerPaused}
                        aria-label={tickerPaused ? 'Play listing preview' : 'Pause listing preview'}
                        onClick={() => setTickerPaused((paused) => !paused)}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card/80 px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-fast ease-standard hover:bg-card hover:text-foreground active:scale-95"
                      >
                        {tickerPaused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
                        <span>{tickerPaused ? 'Play' : 'Pause'}</span>
                      </button>
                    )}
                  </div>
                  <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-background/90 to-transparent z-10 pointer-events-none rounded-t-2xl" />
                  <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-background/90 to-transparent z-10 pointer-events-none rounded-b-2xl" />
                  <div className={`listing-ticker-track flex flex-col gap-2 p-3 ${tickerPaused ? 'is-paused' : ''}`} aria-hidden="true">
                    {[...listings, ...listings].map((item, i) => (
                      <div
                        key={i}
                        className="glass-sheen rounded-xl px-3 py-2.5 flex items-center gap-3 shrink-0"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate leading-tight">
                            {item.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {item.course} · {item.campus}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="font-mono text-sm font-bold text-primary">{item.price}</span>
                          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${conditionStyle[item.condition] ?? "bg-muted text-muted-foreground"}`}>
                            {item.condition}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="glass-sheen rounded-2xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-6 w-6 rounded bg-[#00A550] flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-xs font-bold leading-none">M</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">M-Pesa payments</p>
                        <p className="text-xs text-muted-foreground">Instant, secure, trusted</p>
                      </div>
                    </div>
                  </div>
                  <div className="glass-sheen rounded-2xl p-4">
                    <div className="flex items-center gap-3">
                      <ClientSafeIcon icon={MapPin} className="h-6 w-6 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">Campus pickup</p>
                        <p className="text-xs text-muted-foreground">Meet at your university</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 -left-6 hidden rounded-2xl border border-border bg-card/90 px-4 py-3 text-sm shadow-lg backdrop-blur sm:flex">
                <ClientSafeIcon icon={BadgeCheck} className="mr-2 h-4 w-4 text-primary" />
                4.9 average rating campus-wide
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:px-6 md:px-12">
        <div className="grid gap-6 md:grid-cols-[1.2fr,1fr]">
          <div className="card-surface rounded-3xl p-8 md:p-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-secondary-foreground">
              Why EasyMarket
            </div>
            <h2 className="mt-5 text-3xl font-semibold text-foreground md:text-4xl font-display">
              Built for Kenyan campus life.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Connect with verified classmates at your university, pay with M-Pesa, and never overpay
              for the materials you need to get through the semester.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                {
                  title: "Campus verified",
                  description: "Sellers confirmed as students at your university.",
                  icon: BadgeCheck,
                },
                {
                  title: "Smart pricing",
                  description: "Know the fair price before you negotiate.",
                  icon: TrendingUp,
                },
                {
                  title: "Secure meetups",
                  description: "Suggested pickup spots at campus landmarks.",
                  icon: ShieldCheck,
                },
                {
                  title: "Fast payouts",
                  description: "Get paid to your M-Pesa the moment the deal closes.",
                  icon: Wallet,
                },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-border bg-background/70 p-4">
                  <ClientSafeIcon icon={item.icon} className="h-6 w-6 text-primary" />
                  <h3 className="mt-3 text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4">
            {steps.map((step, index) => (
              <div key={step.title} className={`card-surface rounded-2xl p-6 animate-rise stagger-${index + 1}`}>
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
                    <ClientSafeIcon icon={step.icon} className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      Step 0{index + 1}
                    </p>
                    <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-mesh">
        <div className="container mx-auto px-4 py-16 sm:px-6 md:px-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Explore
              </div>
              <h2 className="mt-4 text-3xl font-semibold text-foreground md:text-4xl font-display">
                Shop by category
              </h2>
              <p className="mt-2 text-muted-foreground md:max-w-2xl">
                From textbooks to tech, find everything you need to stay ahead this semester.
              </p>
            </div>
            <Button variant="outline" className="border-border" asChild>
              <Link href="/category">
                View All Categories <ClientSafeIcon icon={ChevronRight} className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {categories.map((category, index) => (
              <div
                key={category.title}
                className={`card-surface rounded-3xl p-6 transition-transform duration-slow ease-standard hover:-translate-y-1 animate-rise stagger-${index + 1}`}
              >
                <div className="flex items-center justify-between">
                  <ClientSafeIcon icon={category.icon} className="h-7 w-7 text-primary" />
                  <ClientSafeIcon icon={ArrowUpRight} className="h-4 w-4 text-muted-foreground" />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-foreground">{category.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{category.description}</p>
              </div>
            ))}
            <div className="card-surface rounded-3xl p-6 md:col-span-3">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Save your searches
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold text-foreground">
                    Get notified when new items drop
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Track saved searches and get alerts when matching listings appear.
                  </p>
                </div>
                <Button className="w-full md:w-auto" asChild>
                  <Link href="/wishlist">
                    <ClientSafeIcon icon={Sparkles} className="mr-2 h-4 w-4" /> Build your wishlist
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ErrorBoundary fallback={<div>Something went wrong loading products.</div>}>
        <Suspense fallback={<LoadingState variant="skeleton" count={8} />}>
          <ProductsSection />
        </Suspense>
      </ErrorBoundary>

      <section className="container mx-auto px-4 py-16 sm:px-6 md:px-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Student proof
            </div>
            <h2 className="mt-4 text-3xl font-semibold text-foreground md:text-4xl font-display">
              Real students, real campuses
            </h2>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ClientSafeIcon icon={Star} className="h-4 w-4 text-accent" /> Rated 4.9 out of 5 by students
          </div>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {testimonials.map((item, index) => (
            <div key={item.name} className={`card-surface rounded-3xl p-6 animate-rise stagger-${index + 1}`}>
              <p className="text-sm text-muted-foreground">"{item.quote}"</p>
              <div className="mt-6 flex items-center justify-between">
                <div>
                  <p className="text-base font-semibold text-foreground">{item.name}</p>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{item.detail}</p>
                </div>
                <ClientSafeIcon icon={Star} className="h-5 w-5 text-accent" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {!isAuthenticated && (
        <section className="relative overflow-hidden bg-mesh">
          <div className="absolute inset-0 noise-overlay opacity-40" aria-hidden />
          <div className="container mx-auto relative z-10 px-4 py-16 sm:px-6 md:px-12">
            <div className="mx-auto max-w-3xl card-surface rounded-3xl p-8 shadow-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                New? Start here
              </div>
              <h2 className="mt-5 text-3xl font-semibold text-foreground sm:text-4xl font-display">
                Join students across Kenya saving on study materials
              </h2>
              <p className="mt-3 text-muted-foreground">
                Verified sellers, campus pickup points, and M-Pesa payments make trading on EasyMarket effortless.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
                <Button size="lg" className="w-full sm:w-auto" asChild>
                  <Link href="/auth/signup">
                    <ClientSafeIcon icon={Users} className="mr-2 h-4 w-4" />
                    Create Account
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-border" asChild>
                  <Link href="/product">
                    <ClientSafeIcon icon={ShoppingCart} className="mr-2 h-4 w-4" />
                    Browse Marketplace
                  </Link>
                </Button>
              </div>
              <div className="mt-8 grid gap-3 md:grid-cols-3">
                {[
                  'M-Pesa verified',
                  'Campus pickup points',
                  'Student-rated sellers',
                ].map((label) => (
                  <div key={label} className="rounded-2xl border border-border bg-background/60 px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    {label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
