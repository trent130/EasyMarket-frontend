"use client";

import React from "react";
import Image from "next/image";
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
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import { Suspense } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { LoadingState } from "@/components/LoadingState";
import { FeaturedProducts } from "@/components/FeaturedProducts";
import { TrendingProducts } from "@/components/TrendingProducts";
import { ClientSafeIcon } from "@/components/ClientSafeIcon";
import { useAuth } from "@/contexts/AuthContext";

const ProductsSection = () => {
  return (
    <>
      <section className="container mx-auto px-4 py-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Curated picks
            </div>
            <h2 className="mt-4 text-3xl font-semibold text-foreground md:text-4xl">
              Featured products, ready to move
            </h2>
            <p className="mt-2 text-muted-foreground md:max-w-2xl">
              Handpicked listings with clean photos, verified sellers, and fast pickup options.
            </p>
          </div>
          <Link href="/product">
            <Button variant="outline" className="border-border">
              View All <ClientSafeIcon icon={ArrowUpRight} className="ml-2 h-4 w-4" />
            </Button>
          </Link>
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
            <h2 className="mt-4 text-3xl font-semibold text-foreground md:text-4xl">
              What the campus is buying
            </h2>
            <p className="mt-2 text-muted-foreground md:max-w-2xl">
              The most in-demand gear this week, filtered by your campus community.
            </p>
          </div>
          <Link href="/product">
            <Button variant="outline" className="border-border">
              Explore More <ClientSafeIcon icon={ChevronRight} className="ml-2 h-4 w-4" />
            </Button>
          </Link>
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

  const stats = [
    { label: "Active listings", value: "18k+", icon: Package },
    { label: "Campus pickup spots", value: "140+", icon: MapPin },
    { label: "Avg. sell time", value: "2.4 days", icon: Zap },
    { label: "Student savings", value: "$1.3M", icon: Wallet },
  ];

  const steps = [
    {
      title: "List it in minutes",
      description: "Upload photos, set a price, and choose a pickup spot on campus.",
      icon: Sparkles,
    },
    {
      title: "Meet safely on campus",
      description: "We guide you to verified locations and provide seller ratings.",
      icon: ShieldCheck,
    },
    {
      title: "Swap or sell fast",
      description: "Get paid or exchange items with instant chat and offers.",
      icon: Repeat,
    },
  ];

  const categories = [
    {
      title: "Textbooks & readers",
      description: "Latest editions, highlights, and bundles.",
      icon: Book,
    },
    {
      title: "Stationery studio",
      description: "Notebooks, planners, and premium pens.",
      icon: Notebook,
    },
    {
      title: "Calculators & tech",
      description: "Graphing calculators and course gadgets.",
      icon: Calculator,
    },
    {
      title: "Student gear",
      description: "Backpacks, headphones, and daily essentials.",
      icon: Backpack,
    },
  ];

  const testimonials = [
    {
      quote:
        "I sold my stats book in one day and met the buyer at the library. Super smooth.",
      name: "Alyssa R.",
      detail: "Economics, NYU",
    },
    {
      quote:
        "The pickup spots and verified listings make it feel safe and legit.",
      name: "Jordan M.",
      detail: "Computer Science, UT Austin",
    },
    {
      quote:
        "Saved over $120 on lab equipment this semester. I'm not going back to the bookstore.",
      name: "Sana K.",
      detail: "Biology, UCLA",
    },
  ];

  return (
    <main id="main-content" className="w-full bg-background">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-hero" aria-hidden="true" />
        <div className="absolute inset-0 noise-overlay" aria-hidden="true" />
        <div className="container mx-auto px-4 py-16 sm:px-6 md:px-12 lg:px-16 lg:py-24 relative">
          <div className="grid gap-10 lg:grid-cols-[1.1fr,0.9fr] lg:items-center">
            <div className="animate-rise">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">
                EasyMarket
                <ClientSafeIcon icon={BadgeCheck} className="h-4 w-4 text-primary" />
              </div>
              <h1 className="mt-6 text-4xl font-semibold leading-tight text-foreground sm:text-5xl lg:text-6xl">
                The campus marketplace for faster, safer exchanges.
              </h1>
              <p className="mt-4 text-lg text-muted-foreground sm:text-xl">
                Buy, sell, or trade textbooks and gear with students nearby. Verified listings, smart pickup spots,
                and real-time offers keep the market moving.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link href="/product">
                  <Button size="lg" className="w-full sm:w-auto">
                    <ClientSafeIcon icon={ShoppingCart} className="mr-2 h-5 w-5" /> Browse Marketplace
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto border-border">
                    <ClientSafeIcon icon={Users} className="mr-2 h-5 w-5" /> Sell your items
                  </Button>
                </Link>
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
            <div className="relative">
              <div className="card-surface relative rounded-3xl p-6 lg:p-8">
                <div className="absolute -right-10 -top-12 hidden h-32 w-32 rounded-full bg-primary/20 blur-3xl lg:block" />
                <div className="absolute -left-16 bottom-0 hidden h-24 w-24 rounded-full bg-accent/30 blur-3xl lg:block" />
                <div className="overflow-hidden rounded-2xl border border-border bg-background/60">
                  <Image
                    src="/hero.jpg"
                    alt="Students exchanging academic resources"
                    width={900}
                    height={650}
                    className="h-[360px] w-full object-cover sm:h-[420px]"
                    priority
                  />
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="glass-sheen rounded-2xl p-4">
                    <div className="flex items-center gap-3">
                      <ClientSafeIcon icon={ShieldCheck} className="h-6 w-6 text-primary" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">Verified sellers</p>
                        <p className="text-xs text-muted-foreground">Campus ID + reviews</p>
                      </div>
                    </div>
                  </div>
                  <div className="glass-sheen rounded-2xl p-4">
                    <div className="flex items-center gap-3">
                      <ClientSafeIcon icon={Star} className="h-6 w-6 text-accent" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">Top-rated deals</p>
                        <p className="text-xs text-muted-foreground">Updated hourly</p>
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
            <h2 className="mt-5 text-3xl font-semibold text-foreground md:text-4xl">
              A marketplace built around student life.
            </h2>
            <p className="mt-4 text-muted-foreground">
              We connect you with verified classmates, curated pickup zones, and pricing insights so you never
              overpay for academic essentials.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                {
                  title: "Campus verified",
                  description: "Listings checked by student moderators.",
                  icon: BadgeCheck,
                },
                {
                  title: "Smart pricing",
                  description: "Know when a deal is truly a steal.",
                  icon: TrendingUp,
                },
                {
                  title: "Secure meetups",
                  description: "Suggested pickup zones and time windows.",
                  icon: ShieldCheck,
                },
                {
                  title: "Fast payouts",
                  description: "Get paid instantly when the deal closes.",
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
              <h2 className="mt-4 text-3xl font-semibold text-foreground md:text-4xl">
                Shop by category
              </h2>
              <p className="mt-2 text-muted-foreground md:max-w-2xl">
                From textbooks to tech, find everything you need to stay ahead this semester.
              </p>
            </div>
            <Link href="/category">
              <Button variant="outline" className="border-border">
                View All Categories <ClientSafeIcon icon={ChevronRight} className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {categories.map((category, index) => (
              <div
                key={category.title}
                className={`card-surface rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1 animate-rise stagger-${index + 1}`}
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
                    Community wishlist
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold text-foreground">
                    Get notified when new items drop
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Track your saved searches and get real-time alerts for restocks.
                  </p>
                </div>
                <Link href="/wishlist">
                  <Button className="w-full md:w-auto">
                    <ClientSafeIcon icon={Sparkles} className="mr-2 h-4 w-4" /> Build your wishlist
                  </Button>
                </Link>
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
            <h2 className="mt-4 text-3xl font-semibold text-foreground md:text-4xl">
              Built on real campus stories
            </h2>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ClientSafeIcon icon={Star} className="h-4 w-4 text-accent" /> Rated 4.9 out of 5 by students
          </div>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {testimonials.map((item, index) => (
            <div key={item.name} className={`card-surface rounded-3xl p-6 animate-rise stagger-${index + 1}`}>
              <p className="text-sm text-muted-foreground">“{item.quote}”</p>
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
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-br from-primary to-accent" />
            <div className="absolute inset-0 noise-overlay opacity-60" aria-hidden />
            <div className="absolute -top-10 right-10 h-48 w-48 rounded-full bg-background/40 blur-3xl" />
            <div className="absolute bottom-0 left-10 h-40 w-40 rounded-full bg-secondary/30 blur-3xl" />
          </div>
          <div className="container mx-auto relative z-10 px-4 py-16 sm:px-6 md:px-12">
            <div className="mx-auto max-w-3xl rounded-[32px] border border-primary/40 bg-[radial-gradient(circle_at_top,_hsl(var(--primary)/0.12),_transparent_55%)] bg-clip-padding p-8 shadow-[0_20px_70px_rgba(15,23,42,0.5)] backdrop-blur">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/40 bg-primary-foreground/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground/80">
                New? Start here
              </div>
              <h2 className="mt-5 text-3xl font-semibold text-primary-foreground sm:text-4xl">
                Join thousands of students reshaping campus commerce
              </h2>
              <p className="mt-3 text-primary-foreground/80">
                Secure accounts, curated pickup zones, and smart alerts make trading on EasyMarket effortless.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
                <Link href="/auth/signup">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/40"
                  >
                    <ClientSafeIcon icon={Users} className="mr-2 h-4 w-4" />
                    Create Account
                  </Button>
                </Link>
                <Link href="/product">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto border-primary/60 text-primary-foreground hover:bg-primary-foreground/20"
                  >
                    <ClientSafeIcon icon={ShoppingCart} className="mr-2 h-4 w-4" />
                    Browse Marketplace
                  </Button>
                </Link>
              </div>
              <div className="mt-8 grid gap-3 md:grid-cols-3">
                {[
                  'Verified pickups',
                  'Instant chat offers',
                  'Trustworthy student sellers',
                ].map((label) => (
                  <div key={label} className="rounded-2xl border border-primary/30 bg-background/60 px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground">
                    {label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
