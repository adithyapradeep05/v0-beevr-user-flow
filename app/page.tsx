"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Play,
  Brain,
  Workflow,
  Users,
  Shield,
  Sparkles,
  MessageSquare,
  FileText,
  Mail,
  Slack,
  Database,
  CheckCircle2,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroInput, setHeroInput] = useState("");

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <Brain className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-semibold text-foreground">
                Beevr
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <Link
                href="#product"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Product
              </Link>
              <Link
                href="#agents"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Agent Builder
              </Link>
              <Link
                href="#teams"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Teams
              </Link>
              <Link
                href="#pricing"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Pricing
              </Link>
              <Link
                href="/docs"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Docs
              </Link>
            </div>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Start free</Button>
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden border-t border-border bg-background"
          >
            <div className="px-4 py-4 flex flex-col gap-4">
              <Link
                href="#product"
                className="text-sm font-medium text-muted-foreground"
              >
                Product
              </Link>
              <Link
                href="#agents"
                className="text-sm font-medium text-muted-foreground"
              >
                Agent Builder
              </Link>
              <Link
                href="#teams"
                className="text-sm font-medium text-muted-foreground"
              >
                Teams
              </Link>
              <Link
                href="#pricing"
                className="text-sm font-medium text-muted-foreground"
              >
                Pricing
              </Link>
              <Link
                href="/docs"
                className="text-sm font-medium text-muted-foreground"
              >
                Docs
              </Link>
              <div className="flex gap-2 pt-2 border-t border-border">
                <Link href="/login" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Sign in
                  </Button>
                </Link>
                <Link href="/signup" className="flex-1">
                  <Button className="w-full">Start free</Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-4xl mx-auto">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground text-balance"
            >
              your team&apos;s shared brain{" "}
              <span className="text-primary">
                with agents that actually do the work
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto text-pretty"
            >
              connect your docs, slack, gmail, notion, drive, and crm. ask
              anything. then turn answers into visual ai agents that automate
              real workflows.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-8 flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/signup">
                <Button size="lg" className="text-base px-8">
                  Start free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="text-base px-8">
                <Play className="mr-2 h-4 w-4" />
                Watch demo
              </Button>
            </motion.div>
          </div>

          {/* Hero Input */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-16 max-w-3xl mx-auto"
          >
            <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
              <label className="block text-sm font-medium text-foreground mb-3">
                What do you want Beevr to help your team automate?
              </label>
              <div className="relative">
                <Input
                  value={heroInput}
                  onChange={(e) => setHeroInput(e.target.value)}
                  placeholder="Create an agent that checks customer emails, finds complaints, and posts urgent issues in Slack."
                  className="pr-12 h-14 text-base"
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                  <Sparkles className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button variant="secondary" size="sm">
                  Try with demo data
                </Button>
                <Button variant="outline" size="sm">
                  Connect my company data
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Animated Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-20"
          >
            <ProductPreview />
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="product" className="py-24 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              Everything your team needs
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              From asking questions to building powerful automations, Beevr
              brings your company knowledge together.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Brain className="h-6 w-6" />}
              title="Company Brain"
              description="Ask questions across all your company data and get source-backed answers instantly."
            />
            <FeatureCard
              icon={<Workflow className="h-6 w-6" />}
              title="Visual Agent Builder"
              description="Build AI agents with a visual canvas. No code required, but fully customizable."
            />
            <FeatureCard
              icon={<Users className="h-6 w-6" />}
              title="Team Spaces"
              description="Organize knowledge by team, project, or client with granular access controls."
            />
            <FeatureCard
              icon={<Shield className="h-6 w-6" />}
              title="Safe by Design"
              description="Approval queues for risky actions. Full audit logs. You stay in control."
            />
            <FeatureCard
              icon={<Database className="h-6 w-6" />}
              title="Connect Everything"
              description="Slack, Gmail, Drive, Notion, HubSpot, and more. All indexed and searchable."
            />
            <FeatureCard
              icon={<Sparkles className="h-6 w-6" />}
              title="Smart Suggestions"
              description="Beevr learns from your data and suggests automations that actually help."
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              From question to automation in minutes
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              The natural workflow that keeps your team productive.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <StepCard
              number={1}
              title="Connect your data"
              description="Link your docs, Slack, Gmail, and other tools. Beevr indexes everything securely."
            />
            <StepCard
              number={2}
              title="Ask anything"
              description="Ask questions in plain English. Get answers with sources you can trust."
            />
            <StepCard
              number={3}
              title="Build an agent"
              description="Turn answers into visual workflows. Edit nodes, add conditions, customize behavior."
            />
            <StepCard
              number={4}
              title="Activate & monitor"
              description="Test safely, then activate. Monitor runs, approve actions, improve over time."
            />
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              Connect your favorite tools
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Beevr integrates with the tools you already use.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-8 items-center">
            <IntegrationBadge icon={<Slack className="h-8 w-8" />} name="Slack" />
            <IntegrationBadge icon={<Mail className="h-8 w-8" />} name="Gmail" />
            <IntegrationBadge
              icon={<FileText className="h-8 w-8" />}
              name="Google Drive"
            />
            <IntegrationBadge
              icon={<FileText className="h-8 w-8" />}
              name="Notion"
            />
            <IntegrationBadge
              icon={<Database className="h-8 w-8" />}
              name="HubSpot"
            />
            <IntegrationBadge
              icon={<MessageSquare className="h-8 w-8" />}
              name="Intercom"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
            Ready to give your team superpowers?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Start free. No credit card required. Set up in minutes.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" className="text-base px-8">
                Start free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="text-base px-8">
              Talk to sales
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                  <Brain className="h-4 w-4 text-primary-foreground" />
                </div>
                <span className="text-lg font-semibold">Beevr</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Your team&apos;s shared brain with agents that actually do the work.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Agent Builder
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Integrations
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Terms
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Security
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Beevr. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </motion.div>
  );
}

function StepCard({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function IntegrationBadge({
  icon,
  name,
}: {
  icon: React.ReactNode;
  name: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-card border border-border hover:border-primary/50 transition-colors">
      <div className="text-muted-foreground">{icon}</div>
      <span className="text-sm font-medium">{name}</span>
    </div>
  );
}

function ProductPreview() {
  return (
    <div className="relative rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
      {/* Browser chrome */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-muted/50">
        <div className="flex gap-1.5">
          <div className="h-3 w-3 rounded-full bg-red-400" />
          <div className="h-3 w-3 rounded-full bg-yellow-400" />
          <div className="h-3 w-3 rounded-full bg-green-400" />
        </div>
        <div className="flex-1 flex justify-center">
          <div className="px-4 py-1 rounded-md bg-background text-sm text-muted-foreground">
            app.beevr.io
          </div>
        </div>
      </div>

      {/* App Preview */}
      <div className="flex h-[500px]">
        {/* Sidebar */}
        <div className="w-56 border-r border-border bg-sidebar p-4 hidden md:block">
          <div className="flex items-center gap-2 mb-6">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Brain className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-sidebar-foreground">Acme Inc</span>
          </div>
          <nav className="space-y-1">
            {[
              { name: "Home", active: false },
              { name: "Brain", active: true },
              { name: "Team Spaces", active: false },
              { name: "Docs", active: false },
              { name: "Agents", active: false },
              { name: "Approvals", active: false },
            ].map((item) => (
              <div
                key={item.name}
                className={`px-3 py-2 rounded-lg text-sm ${
                  item.active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50"
                }`}
              >
                {item.name}
              </div>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6 overflow-hidden">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-foreground mb-1">
              Ask your company brain
            </h2>
            <p className="text-sm text-muted-foreground">
              Search across all your connected data sources
            </p>
          </div>

          {/* Chat Interface Preview */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
              className="flex justify-end"
            >
              <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-md px-4 py-2 max-w-md">
                What are customers complaining about this week?
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.2 }}
              className="flex gap-3"
            >
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Brain className="h-4 w-4 text-primary" />
              </div>
              <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3 max-w-lg">
                <p className="text-sm mb-3">
                  Based on your support inbox and Slack channels, customers are
                  mostly complaining about:
                </p>
                <div className="space-y-2">
                  {[
                    { issue: "Onboarding delays", count: 6 },
                    { issue: "Billing confusion", count: 4 },
                    { issue: "Missing admin permissions", count: 3 },
                  ].map((item) => (
                    <div
                      key={item.issue}
                      className="flex items-center gap-2 text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      <span>{item.issue}</span>
                      <span className="text-muted-foreground">
                        ({item.count} mentions)
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="secondary">
                    <Workflow className="h-3 w-3 mr-1" />
                    Create Agent
                  </Button>
                  <Button size="sm" variant="outline">
                    View Sources
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sources panel hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6 }}
            className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"
          >
            <span>Sources:</span>
            <span className="px-2 py-1 rounded bg-muted">Gmail: Support inbox</span>
            <span className="px-2 py-1 rounded bg-muted">Slack: #support</span>
            <span className="px-2 py-1 rounded bg-muted">Notion: FAQ</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
