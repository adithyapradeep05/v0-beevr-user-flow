'use client'

import { Activity, Users, Zap, FileText, Link2, Trash2, Smartphone, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

export default function ActivityPage() {
  const activities = [
    {
      id: 1,
      type: 'agent',
      action: 'Agent executed',
      title: 'Lead Qualification Bot',
      user: 'Alice Johnson',
      time: '10 minutes ago',
      status: 'success',
      icon: Zap,
    },
    {
      id: 2,
      type: 'member',
      action: 'Member invited',
      title: 'bob@company.com',
      user: 'You',
      time: '2 hours ago',
      status: 'success',
      icon: Users,
    },
    {
      id: 3,
      type: 'doc',
      action: 'Document added',
      title: 'Product Requirements Q1 2024',
      user: 'Carol Davis',
      time: '4 hours ago',
      status: 'success',
      icon: FileText,
    },
    {
      id: 4,
      type: 'source',
      action: 'Data source connected',
      title: 'Slack Workspace',
      user: 'David Lee',
      time: '1 day ago',
      status: 'success',
      icon: Link2,
    },
    {
      id: 5,
      type: 'agent',
      action: 'Agent execution failed',
      title: 'Email Parser Bot',
      user: 'Emma Wilson',
      time: '2 days ago',
      status: 'error',
      icon: Zap,
    },
    {
      id: 6,
      type: 'doc',
      action: 'Document removed',
      title: 'Outdated Process Docs',
      user: 'Frank Miller',
      time: '3 days ago',
      status: 'warning',
      icon: Trash2,
    },
    {
      id: 7,
      type: 'member',
      action: 'Member removed',
      title: 'jane@company.com',
      user: 'You',
      time: '1 week ago',
      status: 'warning',
      icon: Users,
    },
    {
      id: 8,
      type: 'source',
      action: 'Data sync completed',
      title: 'Gmail Integration',
      user: 'System',
      time: '1 week ago',
      status: 'success',
      icon: Smartphone,
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-600 bg-green-50'
      case 'error':
        return 'text-red-600 bg-red-50'
      case 'warning':
        return 'text-orange-600 bg-orange-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }

  return (
    <div className="flex-1 space-y-6 overflow-auto p-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Activity Feed</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Track all changes and actions in your Beevr workspace
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Input
          placeholder="Search activity..."
          className="max-w-xs"
        />
        <Button variant="outline" size="sm" className="w-full gap-2 sm:w-auto">
          <Filter className="h-4 w-4" />
          Filter
        </Button>
      </div>

      <div className="space-y-2">
        {activities.map((activity) => {
          const IconComponent = activity.icon
          return (
            <Card key={activity.id} className="border border-border bg-card hover:border-primary/50 transition-colors">
              <CardContent className="flex items-center gap-4 py-4">
                <div className={`rounded-lg p-2 ${getStatusColor(activity.status)}`}>
                  <IconComponent className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {activity.action} <span className="font-semibold">{activity.title}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    by {activity.user} • {activity.time}
                  </p>
                </div>
                <div className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(activity.status)}`}>
                  {activity.status === 'success' && 'Success'}
                  {activity.status === 'error' && 'Failed'}
                  {activity.status === 'warning' && 'Warning'}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="flex justify-center pt-4">
        <Button variant="outline">Load more</Button>
      </div>
    </div>
  )
}
