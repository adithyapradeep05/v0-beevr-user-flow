'use client'

import { Zap, Check, AlertCircle, MoreVertical, Unlink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export default function IntegrationsPage() {
  const connectedIntegrations = [
    {
      id: 1,
      name: 'Slack',
      icon: '💬',
      status: 'connected',
      connectedDate: 'Jan 15, 2024',
      description: 'Real-time notifications and AI agent interactions',
    },
    {
      id: 2,
      name: 'Gmail',
      icon: '📧',
      status: 'connected',
      connectedDate: 'Jan 20, 2024',
      description: 'Email parsing and automation',
    },
    {
      id: 3,
      name: 'Google Drive',
      icon: '🔗',
      status: 'connected',
      connectedDate: 'Feb 1, 2024',
      description: 'Document access and sync',
    },
    {
      id: 4,
      name: 'Notion',
      icon: '📝',
      status: 'warning',
      connectedDate: 'Feb 10, 2024',
      description: 'Database sync and content management',
    },
  ]

  const availableIntegrations = [
    {
      id: 5,
      name: 'Salesforce',
      icon: '☁️',
      description: 'CRM data and customer management',
    },
    {
      id: 6,
      name: 'HubSpot',
      icon: '📊',
      description: 'Lead management and automation',
    },
    {
      id: 7,
      name: 'Stripe',
      icon: '💳',
      description: 'Payment processing and billing',
    },
    {
      id: 8,
      name: 'GitHub',
      icon: '🐙',
      description: 'Code repository and issue tracking',
    },
  ]

  return (
    <div className="flex-1 space-y-6 overflow-auto p-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Integrations</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Connect data sources and tools to power your AI agents
        </p>
      </div>

      <div className="space-y-6">
        {/* Connected Integrations */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-foreground">Connected Integrations</h2>
          <div className="grid gap-3">
            {connectedIntegrations.map((integration) => {
              const isWarning = integration.status === 'warning'
              return (
                <Card
                  key={integration.id}
                  className={`border transition-colors ${
                    isWarning
                      ? 'border-orange-200 bg-orange-50/50'
                      : 'border-border bg-card hover:border-primary/50'
                  }`}
                >
                  <CardContent className="flex items-center justify-between py-4">
                    <div className="flex items-center gap-4">
                      <div className="text-3xl">{integration.icon}</div>
                      <div>
                        <p className="font-medium text-foreground flex items-center gap-2">
                          {integration.name}
                          {integration.status === 'connected' && (
                            <span className="flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                              <Check className="h-3 w-3" />
                              Connected
                            </span>
                          )}
                          {integration.status === 'warning' && (
                            <span className="flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
                              <AlertCircle className="h-3 w-3" />
                              Auth Expired
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">{integration.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">Connected {integration.connectedDate}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {integration.status === 'warning' && (
                          <DropdownMenuItem className="gap-2">
                            Reauthorize
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="gap-2">
                          View Logs
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 text-destructive">
                          <Unlink className="h-4 w-4" />
                          Disconnect
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Available Integrations */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-foreground">Available Integrations</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {availableIntegrations.map((integration) => (
              <Card key={integration.id} className="border border-border bg-card hover:border-primary/50 transition-colors cursor-pointer">
                <CardContent className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">{integration.icon}</div>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{integration.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{integration.description}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="ml-2">
                    Connect
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Custom Integration */}
        <Card className="border-2 border-dashed border-border bg-muted/30">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Custom Integration
            </CardTitle>
            <CardDescription>Use webhooks and APIs to connect other tools</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline">Configure Webhook</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
