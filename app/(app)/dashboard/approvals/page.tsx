'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
  AlertTriangle,
  Check,
  X,
  RefreshCw,
  Filter,
  ArrowUpDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'

interface Approval {
  id: string
  agent_id: string
  action_type: string
  action_details: Record<string, unknown>
  context: Record<string, unknown>
  status: 'pending' | 'approved' | 'rejected'
  risk_level: 'low' | 'medium' | 'high' | 'critical'
  estimated_impact: string | null
  affected_resources: string[]
  requested_by: string
  reviewed_by: string | null
  reviewed_at: string | null
  review_comment: string | null
  created_at: string
  agent: {
    id: string
    name: string
    description: string | null
  }
  requester: {
    id: string
    first_name: string | null
    last_name: string | null
    avatar_url: string | null
  }
  reviewer: {
    id: string
    first_name: string | null
    last_name: string | null
    avatar_url: string | null
  } | null
}

type FilterTab = 'pending' | 'approved' | 'rejected' | 'all'
type SortOption = 'newest' | 'oldest' | 'highest_risk'

export const dynamic = "force-dynamic";

export default function ApprovalsPage() {
  const supabase = createClient()
  const [approvals, setApprovals] = useState<Approval[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<FilterTab>('pending')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [selectedApprovals, setSelectedApprovals] = useState<Set<string>>(new Set())
  const [processing, setProcessing] = useState(false)

  // Dialog states
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [selectedApprovalForReject, setSelectedApprovalForReject] = useState<string | null>(null)
  const [rejectComment, setRejectComment] = useState('')
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null)

  const fetchApprovals = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (activeTab !== 'all') {
        params.set('status', activeTab)
      }
      params.set('sortBy', sortBy)

      const response = await supabase
        .from('approvals')
        .select(`
          *,
          agent:agents!approvals_agent_id_fkey(id, name, description),
          requester:profiles!approvals_requested_by_fkey(id, first_name, last_name, avatar_url),
          reviewer:profiles!approvals_reviewed_by_fkey(id, first_name, last_name, avatar_url)
        `)
        .order(activeTab === 'pending' ? 'created_at' : 'created_at', { ascending: sortBy === 'oldest' })

      if (response.error) throw response.error
      setApprovals(response.data || [])
    } catch (error) {
      console.error('Error fetching approvals:', error)
    } finally {
      setLoading(false)
    }
  }, [supabase, activeTab, sortBy])

  useEffect(() => {
    fetchApprovals()

    // Poll for updates every 30 seconds
    const interval = setInterval(fetchApprovals, 30000)
    return () => clearInterval(interval)
  }, [fetchApprovals])

  const handleRespond = async (id: string, action: 'approve' | 'reject', comment?: string) => {
    setProcessing(true)
    try {
      const response = await fetch(`/api/approvals/${id}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, comment }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to process approval')
      }

      await fetchApprovals()
      setSelectedApprovals((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    } catch (error) {
      console.error('Error responding to approval:', error)
      alert(error instanceof Error ? error.message : 'Failed to process approval')
    } finally {
      setProcessing(false)
    }
  }

  const handleBulkRespond = async (action: 'approve' | 'reject') => {
    if (selectedApprovals.size === 0) return

    const confirmation = action === 'approve'
      ? `Are you sure you want to approve ${selectedApprovals.size} approval(s)?`
      : `Are you sure you want to reject ${selectedApprovals.size} approval(s)?`

    if (!confirm(confirmation)) return

    setProcessing(true)
    try {
      for (const id of selectedApprovals) {
        await handleRespond(id, action)
      }
      setSelectedApprovals(new Set())
    } finally {
      setProcessing(false)
    }
  }

  const handleSelectApproval = (id: string) => {
    setSelectedApprovals((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const handleSelectAll = () => {
    if (selectedApprovals.size === filteredApprovals.length) {
      setSelectedApprovals(new Set())
    } else {
      setSelectedApprovals(new Set(filteredApprovals.map((a) => a.id)))
    }
  }

  const openRejectDialog = (id: string) => {
    setSelectedApprovalForReject(id)
    setRejectComment('')
    setRejectDialogOpen(true)
  }

  const confirmReject = async () => {
    if (selectedApprovalForReject) {
      await handleRespond(selectedApprovalForReject, 'reject', rejectComment)
      setRejectDialogOpen(false)
      setSelectedApprovalForReject(null)
      setRejectComment('')
    }
  }

  const openDetailDialog = (approval: Approval) => {
    setSelectedApproval(approval)
    setDetailDialogOpen(true)
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        )
      case 'approved':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        )
      case 'rejected':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        )
      default:
        return null
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 60) return `${diffMins} min ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    return date.toLocaleDateString()
  }

  const getRequesterName = (requester: Approval['requester']) => {
    if (requester.first_name && requester.last_name) {
      return `${requester.first_name} ${requester.last_name}`
    }
    return 'Unknown User'
  }

  const filteredApprovals = approvals.filter((a) => a.status === activeTab || activeTab === 'all')

  const pendingCount = approvals.filter((a) => a.status === 'pending').length

  if (loading) {
    return (
      <div className="flex-1 space-y-6 overflow-auto p-6">
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6 overflow-auto p-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Approval Queue</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Review and approve automated workflows before they go live
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
            <SelectTrigger className="w-[160px]">
              <ArrowUpDown className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="highest_risk">Highest Risk</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={fetchApprovals}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {selectedApprovals.size > 0 && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="flex items-center justify-between py-3">
            <span className="text-sm font-medium">
              {selectedApprovals.size} selected
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="border-destructive/50 text-destructive hover:bg-destructive/10"
                onClick={() => handleBulkRespond('reject')}
                disabled={processing}
              >
                <X className="h-4 w-4 mr-1" />
                Reject All
              </Button>
              <Button
                size="sm"
                className="bg-primary hover:bg-primary/90"
                onClick={() => handleBulkRespond('approve')}
                disabled={processing}
              >
                <Check className="h-4 w-4 mr-1" />
                Approve All
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as FilterTab)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending" className="flex items-center gap-2 relative">
            <Clock className="h-4 w-4" />
            <span className="hidden sm:inline">Pending</span>
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 ml-2 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                {pendingCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="approved" className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span className="hidden sm:inline">Approved</span>
          </TabsTrigger>
          <TabsTrigger value="rejected" className="flex items-center gap-2">
            <XCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Rejected</span>
          </TabsTrigger>
          <TabsTrigger value="all" className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">All</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {filteredApprovals.length === 0 ? (
            <Card className="border border-border bg-card">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Clock className="mb-4 h-12 w-12 text-muted-foreground/50" />
                <p className="text-center text-muted-foreground">
                  {activeTab === 'pending'
                    ? 'No pending approvals'
                    : activeTab === 'approved'
                    ? 'No approved approvals'
                    : activeTab === 'rejected'
                    ? 'No rejected approvals'
                    : 'No approvals found'}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredApprovals.map((approval) => (
              <Card
                key={approval.id}
                className={`border border-border bg-card hover:border-primary/50 transition-colors ${
                  selectedApprovals.has(approval.id) ? 'ring-2 ring-primary' : ''
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      {activeTab === 'pending' && (
                        <input
                          type="checkbox"
                          checked={selectedApprovals.has(approval.id)}
                          onChange={() => handleSelectApproval(approval.id)}
                          className="mt-1 h-4 w-4 rounded border-gray-400"
                        />
                      )}
                      <div>
                        <CardTitle className="text-lg text-foreground">
                          {approval.action_type.replace(/_/g, ' ')}
                        </CardTitle>
                        <CardDescription className="mt-1 text-xs">
                          Agent:{' '}
                          <span className="font-medium text-foreground">
                            {approval.agent?.name || 'Unknown Agent'}
                          </span>
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {getStatusBadge(approval.status)}
                      {approval.risk_level && (
                        <Badge
                          variant="outline"
                          className={`${getRiskColor(approval.risk_level)} text-xs`}
                        >
                          {approval.risk_level === 'critical' || approval.risk_level === 'high' ? (
                            <AlertTriangle className="h-3 w-3 mr-1" />
                          ) : null}
                          {approval.risk_level} risk
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {approval.action_details && Object.keys(approval.action_details).length > 0 && (
                    <div className="rounded-md bg-muted/50 p-3">
                      <p className="text-xs font-medium text-muted-foreground mb-2">
                        Action Details
                      </p>
                      <div className="space-y-1">
                        {Object.entries(approval.action_details).map(([key, value]) => (
                          <div key={key} className="flex justify-between text-sm">
                            <span className="text-muted-foreground">{key}:</span>
                            <span className="font-medium">{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {approval.context && Object.keys(approval.context).length > 0 && (
                    <div className="rounded-md bg-accent/50 p-3">
                      <p className="text-xs font-medium text-muted-foreground mb-2">
                        Context
                      </p>
                      <p className="text-sm">{JSON.stringify(approval.context)}</p>
                    </div>
                  )}

                  {approval.review_comment && (
                    <div className="rounded-md bg-red-50 p-3 text-xs text-red-700">
                      <p className="font-medium">Reason for rejection:</p>
                      <p className="mt-1">{approval.review_comment}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                    <div>
                      <p>
                        Requested by {getRequesterName(approval.requester)} •{' '}
                        {formatDate(approval.created_at)}
                      </p>
                      {approval.reviewed_at && approval.reviewer && (
                        <p className="mt-1">
                          {approval.status === 'approved' ? 'Approved' : 'Reviewed'} by{' '}
                          {approval.reviewer.first_name && approval.reviewer.last_name
                            ? `${approval.reviewer.first_name} ${approval.reviewer.last_name}`
                            : 'Unknown'}{' '}
                          • {formatDate(approval.reviewed_at)}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2"
                        onClick={() => openDetailDialog(approval)}
                      >
                        <MessageSquare className="h-4 w-4" />
                        Details
                      </Button>
                      {approval.status === 'pending' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-destructive/50 text-destructive hover:bg-destructive/10"
                            onClick={() => openRejectDialog(approval.id)}
                          >
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            className="bg-primary hover:bg-primary/90"
                            onClick={() => handleRespond(approval.id, 'approve')}
                            disabled={processing}
                          >
                            Approve
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Approval</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this approval.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Enter reason for rejection..."
            value={rejectComment}
            onChange={(e) => setRejectComment(e.target.value)}
            rows={4}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmReject}
              disabled={!rejectComment.trim()}
            >
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedApproval?.action_type.replace(/_/g, ' ')}</DialogTitle>
            <DialogDescription>
              Requested by {selectedApproval && getRequesterName(selectedApproval.requester)}
            </DialogDescription>
          </DialogHeader>
          {selectedApproval && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Status</p>
                  <p className="mt-1">{getStatusBadge(selectedApproval.status)}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Agent</p>
                  <p className="mt-1">{selectedApproval.agent?.name || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Risk Level</p>
                  <p className="mt-1">
                    <Badge
                      variant="outline"
                      className={getRiskColor(selectedApproval.risk_level || 'medium')}
                    >
                      {selectedApproval.risk_level || 'medium'}
                    </Badge>
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Requested</p>
                  <p className="mt-1">{formatDate(selectedApproval.created_at)}</p>
                </div>
              </div>

              {selectedApproval.action_details &&
                Object.keys(selectedApproval.action_details).length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Action Details</p>
                    <div className="mt-2 rounded-md bg-muted/50 p-3">
                      {Object.entries(selectedApproval.action_details).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{key}:</span>
                          <span className="font-medium">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {selectedApproval.context && Object.keys(selectedApproval.context).length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Context</p>
                  <div className="mt-2 rounded-md bg-accent/50 p-3">
                    <pre className="text-sm whitespace-pre-wrap">
                      {JSON.stringify(selectedApproval.context, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {selectedApproval.affected_resources &&
                selectedApproval.affected_resources.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      Affected Resources
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedApproval.affected_resources.map((resource, idx) => (
                        <Badge key={idx} variant="outline">
                          {resource}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

              {selectedApproval.review_comment && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    {selectedApproval.status === 'approved' ? 'Approval' : 'Rejection'} Comment
                  </p>
                  <div className="mt-2 rounded-md bg-muted/50 p-3">
                    <p className="text-sm">{selectedApproval.review_comment}</p>
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
              Close
            </Button>
            {selectedApproval?.status === 'pending' && (
              <>
                <Button
                  variant="outline"
                  className="border-destructive/50 text-destructive hover:bg-destructive/10"
                  onClick={() => {
                    setDetailDialogOpen(false)
                    if (selectedApproval) openRejectDialog(selectedApproval.id)
                  }}
                >
                  Reject
                </Button>
                <Button
                  className="bg-primary hover:bg-primary/90"
                  onClick={() => {
                    if (selectedApproval) handleRespond(selectedApproval.id, 'approve')
                    setDetailDialogOpen(false)
                  }}
                >
                  Approve
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
