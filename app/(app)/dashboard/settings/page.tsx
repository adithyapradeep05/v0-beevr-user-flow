'use client'

import { Settings, Users, Zap, Lock, Bell, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

export default function SettingsPage() {
  const settingsGroups = [
    {
      id: 'workspace',
      title: 'Workspace Settings',
      description: 'Manage your workspace name, logo, and general settings',
      icon: Settings,
      href: '/dashboard/settings',
      active: true,
    },
    {
      id: 'members',
      title: 'Members & Permissions',
      description: 'Manage team members, roles, and access controls',
      icon: Users,
      href: '/dashboard/settings/members',
    },
    {
      id: 'integrations',
      title: 'Integrations',
      description: 'Connect data sources and configure automation rules',
      icon: Zap,
      href: '/dashboard/settings/integrations',
    },
    {
      id: 'security',
      title: 'Security',
      description: 'Manage API keys, authentication, and security settings',
      icon: Shield,
      href: '/dashboard/settings/security',
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Configure email and notification preferences',
      icon: Bell,
      href: '/dashboard/settings/notifications',
    },
    {
      id: 'billing',
      title: 'Billing & Plan',
      description: 'Manage subscription, billing, and payment methods',
      icon: Lock,
      href: '/dashboard/settings/billing',
    },
  ]

  return (
    <div className="flex-1 space-y-6 overflow-auto p-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage your workspace and account preferences
        </p>
      </div>

      <div className="grid gap-4">
        {settingsGroups.map((group) => {
          const IconComponent = group.icon
          return (
            <Link key={group.id} href={group.href}>
              <Card
                className={`border transition-all cursor-pointer hover:border-primary/50 ${
                  group.active
                    ? 'border-primary/30 bg-primary/5'
                    : 'border-border bg-card'
                }`}
              >
                <CardContent className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-4">
                    <div className={`rounded-lg p-2.5 ${
                      group.active
                        ? 'bg-primary/10 text-primary'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{group.title}</p>
                      <p className="text-xs text-muted-foreground">{group.description}</p>
                    </div>
                  </div>
                  <div className="text-muted-foreground">→</div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      <Card className="border-2 border-dashed border-border bg-muted/30">
        <CardHeader>
          <CardTitle className="text-base">Danger Zone</CardTitle>
          <CardDescription>Irreversible actions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Delete Workspace</p>
              <p className="text-xs text-muted-foreground">Permanently delete this workspace and all data</p>
            </div>
            <Button variant="destructive" size="sm">
              Delete
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
