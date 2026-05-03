'use client'

import { Clock, CheckCircle2, XCircle, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function ApprovalsPage() {
  const pendingApprovals = [
    {
      id: 1,
      title: 'Slack Message Response Automation',
      agent: 'Support Bot',
      description: 'Auto-respond to support tickets in #help channel',
      requestedBy: 'Alice Johnson',
      date: '2 hours ago',
      type: 'workflow',
    },
    {
      id: 2,
      title: 'CRM Lead Qualification',
      agent: 'Lead Scorer',
      description: 'Automatically score and qualify new leads',
      requestedBy: 'Bob Smith',
      date: '4 hours ago',
      type: 'workflow',
    },
    {
      id: 3,
      title: 'Gmail Invoice Parser',
      agent: 'Invoice Bot',
      description: 'Extract and categorize invoices from email',
      requestedBy: 'Carol Davis',
      date: '6 hours ago',
      type: 'workflow',
    },
  ]

  const approvedApprovals = [
    {
      id: 4,
      title: 'Daily Standup Summary',
      agent: 'Daily Digest',
      description: 'Post daily summary to #updates',
      requestedBy: 'David Lee',
      date: 'Yesterday',
      approvedBy: 'You',
    },
    {
      id: 5,
      title: 'Notion Database Sync',
      agent: 'DB Sync Bot',
      description: 'Sync Notion database with CRM',
      requestedBy: 'Emma Wilson',
      date: '2 days ago',
      approvedBy: 'Emma Wilson',
    },
  ]

  const rejectedApprovals = [
    {
      id: 6,
      title: 'Mass Email Campaign',
      agent: 'Email Sender',
      description: 'Send marketing emails to all contacts',
      requestedBy: 'Frank Miller',
      date: '3 days ago',
      rejectedBy: 'You',
      reason: 'Requires additional compliance review',
    },
  ]

  return (
    <div className="flex-1 space-y-6 overflow-auto p-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Approval Queue</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Review and approve automated workflows before they go live
        </p>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span className="hidden sm:inline">Pending</span>
            <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
              {pendingApprovals.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="approved" className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span className="hidden sm:inline">Approved</span>
          </TabsTrigger>
          <TabsTrigger value="rejected" className="flex items-center gap-2">
            <XCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Rejected</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingApprovals.length === 0 ? (
            <Card className="border border-border bg-card">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Clock className="mb-4 h-12 w-12 text-muted-foreground/50" />
                <p className="text-center text-muted-foreground">No pending approvals</p>
              </CardContent>
            </Card>
          ) : (
            pendingApprovals.map((approval) => (
              <Card key={approval.id} className="border border-border bg-card hover:border-primary/50 transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg text-foreground">{approval.title}</CardTitle>
                      <CardDescription className="mt-1 text-xs">
                        Agent: <span className="font-medium text-foreground">{approval.agent}</span>
                      </CardDescription>
                    </div>
                    <div className="rounded-full bg-yellow-50 px-3 py-1 text-xs font-medium text-yellow-700">
                      Pending
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-foreground/80">{approval.description}</p>
                  <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                    <div>
                      <p>Requested by {approval.requestedBy} • {approval.date}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-destructive/50 text-destructive hover:bg-destructive/10"
                      >
                        Reject
                      </Button>
                      <Button size="sm" className="bg-primary hover:bg-primary/90">
                        Approve
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="approved" className="space-y-4">
          {approvedApprovals.map((approval) => (
            <Card key={approval.id} className="border border-border bg-card">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg text-foreground">{approval.title}</CardTitle>
                    <CardDescription className="mt-1 text-xs">
                      Agent: <span className="font-medium text-foreground">{approval.agent}</span>
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Approved
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-foreground/80">{approval.description}</p>
                <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                  <p>Approved by {approval.approvedBy} • {approval.date}</p>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <MessageSquare className="h-4 w-4" />
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="rejected" className="space-y-4">
          {rejectedApprovals.map((approval) => (
            <Card key={approval.id} className="border border-border bg-card">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg text-foreground">{approval.title}</CardTitle>
                    <CardDescription className="mt-1 text-xs">
                      Agent: <span className="font-medium text-foreground">{approval.agent}</span>
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                    <XCircle className="h-3 w-3" />
                    Rejected
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-foreground/80">{approval.description}</p>
                <div className="rounded-md bg-red-50 p-3 text-xs text-red-700">
                  <p className="font-medium">Reason for rejection:</p>
                  <p className="mt-1">{approval.reason}</p>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                  <p>Rejected by {approval.rejectedBy} • {approval.date}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
