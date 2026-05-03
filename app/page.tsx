"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Users,
  Bot,
  Workflow,
  Check,
  Star,
  Menu,
  X,
  Mail,
  Slack,
  Database,
  FileText,
  Zap,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-[#262626]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f59e0b]">
                <Brain className="h-5 w-5 text-black" />
              </div>
              <span className="text-xl font-semibold text-white">Beevr</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <Link
                href="#product"
                className="text-sm font-medium text-zinc-400 hover:text-white transition-colors"
              >
                Product
              </Link>
              <Link
                href="#features"
                className="text-sm font-medium text-zinc-400 hover:text-white transition-colors"
              >
                Features
              </Link>
              <Link
                href="#customers"
                className="text-sm font-medium text-zinc-400 hover:text-white transition-colors"
              >
                Customers
              </Link>
              <Link
                href="#pricing"
                className="text-sm font-medium text-zinc-400 hover:text-white transition-colors"
              >
                Pricing
              </Link>
            </div>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-4">
              <Button variant="ghost" className="border border-[#262626] text-zinc-400 hover:text-white hover:bg-[#1a1a1a]">
                Get Started
              </Button>
              <Button className="bg-[#f59e0b] text-black hover:bg-[#d97706]">
                Start Free
              </Button>
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 text-zinc-400"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#262626] bg-[#0a0a0a]">
            <div className="px-4 py-4 flex flex-col gap-4">
              <Link href="#product" className="text-sm font-medium text-zinc-400" onClick={() => setMobileMenuOpen(false)}>
                Product
              </Link>
              <Link href="#features" className="text-sm font-medium text-zinc-400" onClick={() => setMobileMenuOpen(false)}>
                Features
              </Link>
              <Link href="#customers" className="text-sm font-medium text-zinc-400" onClick={() => setMobileMenuOpen(false)}>
                Customers
              </Link>
              <Link href="#pricing" className="text-sm font-medium text-zinc-400" onClick={() => setMobileMenuOpen(false)}>
                Pricing
              </Link>
              <div className="flex gap-2 pt-2 border-t border-[#262626]">
                <Button variant="ghost" className="flex-1 border border-[#262626] text-zinc-400">
                  Get Started
                </Button>
                <Button className="flex-1 bg-[#f59e0b] text-black">Start Free</Button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white text-balance">
              The Shared Brain for Your Team
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-zinc-400 max-w-3xl mx-auto">
              Connect your company knowledge, ask questions, and build AI agents that automate workflows — all in one place.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Button className="bg-[#f59e0b] text-black hover:bg-[#d97706] text-base px-8">
                Start Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="ghost" className="border border-[#262626] text-white hover:bg-[#1a1a1a] text-base px-8">
                Watch Demo
              </Button>
            </div>
          </div>

          {/* Dashboard Mockup */}
          <div className="mt-20 max-w-5xl mx-auto">
            <div className="rounded-2xl border border-[#262626] bg-[#141414] shadow-2xl overflow-hidden">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-[#262626] bg-[#1a1a1a]">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-[#ef4444]" />
                  <div className="h-3 w-3 rounded-full bg-[#f59e0b]" />
                  <div className="h-3 w-3 rounded-full bg-[#22c55e]" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="px-4 py-1 rounded-md bg-[#0a0a0a] text-sm text-zinc-400">
                    app.beevr.io/brain
                  </div>
                </div>
              </div>

              {/* App Preview */}
              <div className="flex">
                {/* Sidebar */}
                <div className="w-56 border-r border-[#262626] p-4 hidden md:block">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="h-8 w-8 rounded-lg bg-[#f59e0b] flex items-center justify-center">
                      <Brain className="h-4 w-4 text-black" />
                    </div>
                    <span className="font-semibold text-white">Acme Inc</span>
                  </div>
                  <nav className="space-y-1">
                    {["Home", "Brain", "Team Spaces", "Docs", "Agents", "Approvals"].map((item, i) => (
                      <div
                        key={item}
                        className={cn(
                          "px-3 py-2 rounded-lg text-sm cursor-pointer",
                          i === 1 ? "bg-[#f59e0b]/10 text-[#f59e0b]" : "text-zinc-400 hover:bg-[#1a1a1a]"
                        )}
                      >
                        {item}
                      </div>
                    ))}
                  </nav>
                </div>

                {/* Main Content */}
                <div className="flex-1 p-6">
                  <div className="mb-6">
                    <h2 className="text-xl font-semibold text-white mb-1">Ask your company brain</h2>
                    <p className="text-sm text-zinc-400">Search across all your connected data sources</p>
                  </div>

                  {/* Chat Interface */}
                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <div className="bg-[#f59e0b] text-black rounded-2xl rounded-br-md px-4 py-2 max-w-md">
                        What were the key decisions from last week&apos;s leadership meeting?
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <div className="h-8 w-8 rounded-full bg-[#f59e0b]/10 flex items-center justify-center shrink-0">
                        <Brain className="h-4 w-4 text-[#f59e0b]" />
                      </div>
                      <div className="bg-[#1a1a1a] rounded-2xl rounded-bl-md px-4 py-3 max-w-lg border border-[#262626]">
                        <p className="text-sm text-zinc-400 mb-3">
                          Based on your meeting notes and Slack channels, here are the key decisions from last week:
                        </p>
                        <div className="space-y-2">
                          {[
                            { decision: "Approved Q3 marketing budget", source: "Notion: Leadership" },
                            { decision: "Go-ahead for new hire interviews", source: "Gmail: Sarah Chen" },
                            { decision: "Product launch pushed to Sept 15", source: "Slack: #general" },
                          ].map((item, i) => (
                            <div key={i} className="flex items-start gap-2 text-sm">
                              <Check className="h-4 w-4 text-[#f59e0b] mt-0.5 shrink-0" />
                              <div>
                                <span className="text-white">{item.decision}</span>
                                <span className="text-zinc-500 ml-2">({item.source})</span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 flex gap-2">
                          <Button size="sm" className="bg-[#f59e0b] text-black hover:bg-[#d97706]">
                            <Bot className="h-3 w-3 mr-1" />
                            Create Agent
                          </Button>
                          <Button size="sm" variant="ghost" className="border border-[#262626] text-zinc-400">
                            View Sources
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-[#141414]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">How it works</h2>
            <p className="mt-4 text-lg text-zinc-400">Get started in minutes, not months.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "001",
                title: "Connect Data",
                description: "Link your Slack, Gmail, Notion, Drive, and more. Beevr securely indexes everything.",
                icon: <Database className="h-6 w-6" />,
              },
              {
                step: "002",
                title: "Ask Questions",
                description: "Ask anything in plain English. Get answers with source citations you can verify.",
                icon: <Brain className="h-6 w-6" />,
              },
              {
                step: "003",
                title: "Build Agents",
                description: "Turn answers into visual AI workflows. No code required, fully customizable.",
                icon: <Bot className="h-6 w-6" />,
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#f59e0b]/10 border border-[#f59e0b]/20 mb-6">
                  <span className="text-[#f59e0b] font-mono text-lg font-bold">{item.step}</span>
                </div>
                <div className="flex justify-center mb-4">
                  <div className="p-3 rounded-lg bg-[#1a1a1a] border border-[#262626] text-[#f59e0b]">
                    {item.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-zinc-400">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Everything your team needs</h2>
            <p className="mt-4 text-lg text-zinc-400">Powerful features that make your team more productive.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                num: "001",
                title: "Company Brain",
                description: "Ask questions across all your company data and get instant, source-backed answers.",
                icon: <Brain className="h-6 w-6" />,
              },
              {
                num: "002",
                title: "Agent Builder",
                description: "Build AI agents with a visual canvas. No code required, but fully customizable.",
                icon: <Bot className="h-6 w-6" />,
              },
              {
                num: "003",
                title: "Team Spaces",
                description: "Organize knowledge by team, project, or client with granular access controls.",
                icon: <Users className="h-6 w-6" />,
              },
              {
                num: "004",
                title: "Visual Workflow",
                description: "Create automated workflows with an intuitive visual editor. Connect any integration.",
                icon: <Workflow className="h-6 w-6" />,
              },
            ].map((feature) => (
              <div
                key={feature.num}
                className="p-6 rounded-xl bg-[#1a1a1a] border border-[#262626] hover:border-[#f59e0b]/30 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <span className="text-[#f59e0b] font-mono text-sm font-bold">{feature.num}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 rounded-lg bg-[#f59e0b]/10 text-[#f59e0b]">
                        {feature.icon}
                      </div>
                      <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
                    </div>
                    <p className="text-zinc-400 text-sm">{feature.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Integrations Strip */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-[#141414]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Integrates with your tools</h2>
          </div>

          <div className="flex flex-wrap justify-center gap-8 items-center">
            {[
              { name: "Gmail", icon: <Mail className="h-8 w-8" /> },
              { name: "Slack", icon: <Slack className="h-8 w-8" /> },
              { name: "Notion", icon: <FileText className="h-8 w-8" /> },
              { name: "Drive", icon: <Database className="h-8 w-8" /> },
              { name: "HubSpot", icon: <Zap className="h-8 w-8" /> },
            ].map((integration) => (
              <div
                key={integration.name}
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[#1a1a1a] border border-[#262626] hover:border-[#f59e0b]/30 transition-colors"
              >
                <div className="text-zinc-400">{integration.icon}</div>
                <span className="text-sm font-medium text-zinc-400">{integration.name}</span>
              </div>
            ))}
          </div>

          <p className="text-center mt-8 text-zinc-500">and 20+ more</p>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Simple, transparent pricing</h2>
            <p className="mt-4 text-lg text-zinc-400">Start free, upgrade when you need to.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free */}
            <div className="p-6 rounded-xl bg-[#1a1a1a] border border-[#262626]">
              <h3 className="text-lg font-semibold text-white mb-2">Free</h3>
              <p className="text-zinc-400 text-sm mb-4">For individuals getting started</p>
              <div className="text-3xl font-bold text-white mb-6">$0</div>
              <ul className="space-y-3 mb-6">
                {["5 connected sources", "100 queries/month", "1 workspace", "Basic agent builder", "Community support"].map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-zinc-400">
                    <Check className="h-4 w-4 text-[#f59e0b]" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="w-full border border-[#262626] bg-transparent text-white hover:bg-[#1a1a1a]">
                Get Started
              </Button>
            </div>

            {/* Pro */}
            <div className="p-6 rounded-xl bg-[#1a1a1a] border-2 border-[#f59e0b] relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#f59e0b] text-black text-xs font-semibold rounded-full">
                Popular
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Pro</h3>
              <p className="text-zinc-400 text-sm mb-4">For teams scaling their workflow</p>
              <div className="text-3xl font-bold text-white mb-6">$49<span className="text-lg text-zinc-400 font-normal">/mo</span></div>
              <ul className="space-y-3 mb-6">
                {["Unlimited sources", "Unlimited queries", "10 workspaces", "Advanced agent builder", "Priority support", "Custom integrations", "Analytics dashboard"].map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-zinc-400">
                    <Check className="h-4 w-4 text-[#f59e0b]" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="w-full bg-[#f59e0b] text-black hover:bg-[#d97706]">
                Start Free Trial
              </Button>
            </div>

            {/* Enterprise */}
            <div className="p-6 rounded-xl bg-[#1a1a1a] border border-[#262626]">
              <h3 className="text-lg font-semibold text-white mb-2">Enterprise</h3>
              <p className="text-zinc-400 text-sm mb-4">For organizations with custom needs</p>
              <div className="text-3xl font-bold text-white mb-6">Custom</div>
              <ul className="space-y-3 mb-6">
                {["Unlimited everything", "SSO & SAML", "Dedicated support", "Custom SLA", "On-premise deployment", "Advanced security", "Training & onboarding"].map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-zinc-400">
                    <Check className="h-4 w-4 text-[#f59e0b]" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="w-full border border-[#262626] bg-transparent text-white hover:bg-[#1a1a1a]">
                Contact Sales
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="customers" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#141414]">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Loved by teams everywhere</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: "Beevr transformed how our team handles customer support. We can now answer complex questions in seconds, not hours.",
                name: "Sarah Chen",
                company: "TechFlow Inc",
              },
              {
                quote: "The agent builder is incredibly powerful. We built a workflow that saves us 20 hours per week on data entry.",
                name: "Marcus Johnson",
                company: "DataSync",
              },
              {
                quote: "Finally, a tool that actually understands our company's knowledge. Beevr is now our go-to for any team question.",
                name: "Emily Rodriguez",
                company: "GrowthLabs",
              },
            ].map((testimonial, i) => (
              <div key={i} className="p-6 rounded-xl bg-[#1a1a1a] border border-[#262626]">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-[#f59e0b] text-[#f59e0b]" />
                  ))}
                </div>
                <p className="text-zinc-300 text-sm mb-4">&ldquo;{testimonial.quote}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-[#262626] flex items-center justify-center text-[#f59e0b] font-semibold">
                    {testimonial.name.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{testimonial.name}</div>
                    <div className="text-xs text-zinc-500">{testimonial.company}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Ready to give your team superpowers?</h2>
          <p className="mt-4 text-lg text-zinc-400">Start free. No credit card required. Set up in minutes.</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-[#f59e0b] text-black hover:bg-[#d97706] text-base px-8">
              Start Free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button variant="ghost" className="border border-[#262626] text-white hover:bg-[#1a1a1a] text-base px-8">
              Talk to Sales
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#262626] py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f59e0b]">
                  <Brain className="h-4 w-4 text-black" />
                </div>
                <span className="text-lg font-semibold text-white">Beevr</span>
              </div>
              <p className="text-sm text-zinc-500">The shared brain for your team.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li><Link href="#" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Integrations</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li><Link href="#" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Careers</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li><Link href="#" className="hover:text-white transition-colors">Privacy</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Terms</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Security</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-[#262626] text-center text-sm text-zinc-500">
            &copy; {new Date().getFullYear()} Beevr. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}