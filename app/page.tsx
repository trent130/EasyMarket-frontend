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
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import { Suspense } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { LoadingState } from "@/components/LoadingState";
import { FeaturedProducts } from "@/components/FeaturedProducts";
import { TrendingProducts } from "@/components/TrendingProducts";
import { ClientSafeIcon } from "@/components/ClientSafeIcon";
import { useAuth } from "@/contexts/AuthContext";
import { productsApiService } from "@/services/api/products";
import type { Product } from "@/types/product";

const conditionLabel: Record<string, string> = {
  new: "New",
  likeNew: "Like New",
  good: "Good",
  fair: "Fair",
};

const conditionStyle: Record<string, string> = {
  new: "bg-primary/10 text-primary",
  likeNew: "bg-primary/10 text-primary",
  good: "bg-accent/10 text-accent-foreground",
  fair: "bg-muted text-muted-foreground",
};

const ProductsSection = () => {
  return (
    <>
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-3xl font-semibold text-foreground md:text-4xl font-display">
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

      <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-3xl font-semibold text-foreground md:text-4xl font-display">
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
  const [tickerItems, setTickerItems] = React.useState<Product[]>([]);

  React.useEffect(() => {
    let active = true;
    productsApiService
      .getFeaturedProducts()
      .then((items) => {
        if (active) setTickerItems(items);
      })
      .catch(() => {
        if (active) setTickerItems([]);
      });
    return () => {
      active = false;
    };
  }, []);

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
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 paper-rules" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[1.1fr,0.9fr] lg:items-center">
            <div className="animate-rise">
              <h1 className="text-4xl font-semibold leading-[1.05] tracking-[-0.01em] text-foreground sm:text-5xl lg:text-6xl font-display">
                Buy, sell, and study for less.
              </h1>
              <p className="mt-5 text-lg text-muted-foreground sm:text-xl">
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
              <dl className="mt-10 grid grid-cols-2 gap-px border-y border-border bg-border sm:grid-cols-4">
                {stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col gap-1 bg-background px-4 py-4">
                    <dt className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                      {stat.label}
                    </dt>
                    <dd className="font-mono text-xl font-semibold text-foreground">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Hero right panel — animated listing ticker */}
            <div className="relative">
              <div className="rounded-3xl border border-border bg-card p-5 lg:p-6">
                <div
                  className="listing-ticker-container rounded-2xl border border-border bg-background h-[380px] sm:h-[440px]"
                  aria-labelledby="listing-preview-title"
                  role="region"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2">
                    <h2 id="listing-preview-title" className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      Listing preview
                    </h2>
                    <button
                      type="button"
                      aria-pressed={tickerPaused}
                      aria-label={tickerPaused ? 'Play listing preview' : 'Pause listing preview'}
                      onClick={() => setTickerPaused((paused) => !paused)}
                      className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-[color,background-color,transform] duration-fast ease-standard hover:text-foreground active:scale-[0.98] motion-reduce:hidden"
                    >
                      {tickerPaused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{tickerPaused ? 'Play' : 'Pause'}</span>
                    </button>
                  </div>
                  <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-background/90 to-transparent z-10 pointer-events-none rounded-t-2xl" />
                  <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-background/90 to-transparent z-10 pointer-events-none rounded-b-2xl" />
                  <div className={`listing-ticker-track flex flex-col gap-2 p-3 ${tickerPaused ? 'is-paused' : ''}`} aria-hidden="true">
                    {[...tickerItems, ...tickerItems].map((item, i) => (
                      <div
                        key={`${item.id}-${i}`}
                        className="rounded-xl border border-border bg-card px-3 py-2.5 flex items-center gap-3 shrink-0"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate leading-tight">
                            {item.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {item.categoryName || "General"} · {conditionLabel[item.condition] ?? "Good"}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="font-mono text-sm font-bold text-primary">Ksh {item.price.toLocaleString()}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-sm border border-current/20 font-mono uppercase tracking-[0.08em] ${conditionStyle[item.condition] ?? "bg-muted text-muted-foreground"}`}>
                            {conditionLabel[item.condition] ?? "Good"}
                          </span>
                        </div>
                      </div>
                    ))}
                    {tickerItems.length === 0 && (
                      <p className="px-3 py-2 text-xs text-muted-foreground">
                        No featured listings yet.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-border bg-background p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-6 w-6 rounded-sm bg-success text-success-foreground flex items-center justify-center flex-shrink-0">
                        <span className="font-mono text-xs font-bold leading-none">M</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">M-Pesa payments</p>
                        <p className="text-xs text-muted-foreground">Instant, secure, trusted</p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-border bg-background p-4">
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
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-[1.2fr,1fr]">
          <div>
            <h2 className="text-3xl font-semibold text-foreground md:text-4xl font-display">
              Built for Kenyan campus life.
            </h2>
            <p className="mt-4 max-w-prose text-muted-foreground">
              Connect with verified classmates at your university, pay with M-Pesa, and never overpay
              for the materials you need to get through the semester.
            </p>
            <div className="mt-10 grid sm:grid-cols-2">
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
              ].map((item, index) => (
                <div
                  key={item.title}
                  className={`border-t border-border py-5 ${index % 2 === 0 ? 'sm:pr-6' : 'sm:border-l sm:pl-6'}`}
                >
                  <ClientSafeIcon icon={item.icon} className="h-5 w-5 text-primary" />
                  <h3 className="mt-3 text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
          <ol className="border-b border-border">
            {steps.map((step, index) => (
              <li key={step.title} className="border-t border-border py-6">
                <div className="flex items-start gap-4">
                  <span className="pt-1 font-mono text-xs font-semibold text-muted-foreground">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground font-display">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-border bg-mesh">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-semibold text-foreground md:text-4xl font-display">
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
            {categories.map((category) => (
              <Link
                key={category.title}
                href="/category"
                className="group rounded-2xl border border-border bg-card p-6 transition-[transform,border-color] duration-fast ease-standard hover:-translate-y-0.5 hover:border-primary/40 active:scale-[0.99]"
              >
                <div className="flex items-center justify-between">
                  <ClientSafeIcon icon={category.icon} className="h-7 w-7 text-primary" />
                  <ClientSafeIcon icon={ArrowUpRight} className="h-4 w-4 text-muted-foreground transition-transform duration-fast ease-standard group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-foreground">{category.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{category.description}</p>
              </Link>
            ))}
            <div className="rounded-2xl border border-border bg-card p-6 md:col-span-3">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-2xl font-semibold text-foreground font-display">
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

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-semibold text-foreground md:text-4xl font-display">
          Real students, real campuses
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure key={item.name} className="rounded-2xl border border-border bg-card p-6">
              <blockquote className="font-display text-lg leading-relaxed text-foreground">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-6">
                <p className="text-base font-semibold text-foreground">{item.name}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.1em] text-muted-foreground">{item.detail}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {!isAuthenticated && (
        <section className="border-t border-border">
          <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl">
              <h2 className="text-3xl font-semibold text-foreground sm:text-4xl font-display">
                Join students across Kenya saving on study materials
              </h2>
              <p className="mt-3 text-muted-foreground">
                Verified sellers, campus pickup points, and M-Pesa payments make trading on EasyMarket effortless.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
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
              <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                <span>M-Pesa verified</span>
                <span>Campus pickup points</span>
                <span>Student-rated sellers</span>
              </p>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
