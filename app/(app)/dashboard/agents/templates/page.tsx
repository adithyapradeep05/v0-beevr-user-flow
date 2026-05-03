"use client";

import Link from "next/link";
import {
  Bot,
  ArrowLeft,
  Calendar,
  AlertTriangle,
  MessageSquare,
  TrendingUp,
  Headphones,
  Package,
  Eye,
  ArrowRight,
  Crown,
  Briefcase,
  Users,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const categories = [
  { id: "all", name: "All", icon: Bot },
  { id: "sales", name: "Sales", icon: Briefcase },
  { id: "support", name: "Support", icon: Headphones },
  { id: "product", name: "Product", icon: Package },
  { id: "founders", name: "Founders", icon: Crown },
  { id: "ops", name: "Ops", icon: Settings },
];

const templates = [
  {
    id: "weekly-summary",
    name: "Weekly Team Summary Agent",
    description:
      "Summarizes Slack, docs, and email activity into a digestible report",
    category: "founders",
    icon: Calendar,
    color: "bg-blue-500",
    popular: true,
    nodes: 8,
    uses: 1240,
  },
  {
    id: "complaint-watchdog",
    name: "Customer Complaint Watchdog",
    description:
      "Detects customer complaints and urgent issues, posts to Slack",
    category: "support",
    icon: AlertTriangle,
    color: "bg-red-500",
    popular: true,
    nodes: 6,
    uses: 980,
  },
  {
    id: "promise-watchdog",
    name: "Promise Watchdog",
    description: "Tracks promises made to customers in emails and conversations",
    category: "sales",
    icon: MessageSquare,
    color: "bg-purple-500",
    popular: false,
    nodes: 7,
    uses: 520,
  },
  {
    id: "sales-followup",
    name: "Sales Follow-Up Agent",
    description: "Finds leads with no reply and drafts follow-up emails",
    category: "sales",
    icon: TrendingUp,
    color: "bg-green-500",
    popular: true,
    nodes: 9,
    uses: 1560,
  },
  {
    id: "support-reply",
    name: "Support Reply Draft Agent",
    description:
      "Drafts customer support replies using your knowledge base docs",
    category: "support",
    icon: Headphones,
    color: "bg-amber-500",
    popular: true,
    nodes: 5,
    uses: 2100,
  },
  {
    id: "product-feedback",
    name: "Product Feedback Agent",
    description: "Clusters feature requests and bugs from customer feedback",
    category: "product",
    icon: Package,
    color: "bg-indigo-500",
    popular: false,
    nodes: 8,
    uses: 680,
  },
  {
    id: "investor-update",
    name: "Investor Update Generator",
    description: "Compiles metrics and highlights into investor update draft",
    category: "founders",
    icon: Crown,
    color: "bg-yellow-500",
    popular: false,
    nodes: 10,
    uses: 340,
  },
  {
    id: "onboarding-tracker",
    name: "Onboarding Progress Tracker",
    description: "Tracks new customer onboarding and flags stuck accounts",
    category: "support",
    icon: Users,
    color: "bg-teal-500",
    popular: false,
    nodes: 7,
    uses: 420,
  },
];

export default function AgentTemplatesPage() {
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/dashboard/agents">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Agent Templates
          </h1>
          <p className="text-muted-foreground">
            Start with a pre-built template and customize for your needs
          </p>
        </div>
      </div>

      {/* Categories */}
      <Tabs defaultValue="all" className="mb-8">
        <TabsList className="flex-wrap h-auto gap-2 bg-transparent p-0">
          {categories.map((category) => (
            <TabsTrigger
              key={category.id}
              value={category.id}
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <category.icon className="h-4 w-4 mr-2" />
              {category.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((category) => (
          <TabsContent key={category.id} value={category.id} className="mt-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates
                .filter(
                  (t) => category.id === "all" || t.category === category.id
                )
                .map((template) => (
                  <TemplateCard key={template.id} template={template} />
                ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function TemplateCard({ template }: { template: (typeof templates)[0] }) {
  return (
    <Card className="h-full hover:shadow-lg transition-shadow group">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl ${template.color} text-white`}
          >
            <template.icon className="h-6 w-6" />
          </div>
          {template.popular && (
            <Badge variant="secondary" className="text-xs">
              Popular
            </Badge>
          )}
        </div>

        <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
          {template.name}
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          {template.description}
        </p>

        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
          <span>{template.nodes} nodes</span>
          <span>{template.uses.toLocaleString()} uses</span>
        </div>

        <div className="flex gap-2">
          <Link href={`/dashboard/agents/new?template=${template.id}`} className="flex-1">
            <Button className="w-full" size="sm">
              Use template
              <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </Link>
          <Button variant="outline" size="sm">
            <Eye className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
