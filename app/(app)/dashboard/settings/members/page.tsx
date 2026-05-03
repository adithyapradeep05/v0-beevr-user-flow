'use client'

import { Users, Plus, MoreVertical, Mail, Trash2, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'

export default function MembersPage() {
  const members = [
    {
      id: 1,
      name: 'You',
      email: 'you@company.com',
      role: 'Admin',
      joinedDate: 'Jan 15, 2024',
      avatar: '👤',
    },
    {
      id: 2,
      name: 'Alice Johnson',
      email: 'alice@company.com',
      role: 'Admin',
      joinedDate: 'Jan 15, 2024',
      avatar: '👩‍💼',
    },
    {
      id: 3,
      name: 'Bob Smith',
      email: 'bob@company.com',
      role: 'Editor',
      joinedDate: 'Feb 20, 2024',
      avatar: '👨‍💻',
    },
    {
      id: 4,
      name: 'Carol Davis',
      email: 'carol@company.com',
      role: 'Viewer',
      joinedDate: 'Mar 10, 2024',
      avatar: '👩‍🔬',
    },
  ]

  const pendingInvites = [
    {
      id: 1,
      email: 'david@company.com',
      role: 'Editor',
      invitedDate: '2 days ago',
    },
    {
      id: 2,
      email: 'emma@company.com',
      role: 'Viewer',
      invitedDate: '1 week ago',
    },
  ]

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Admin':
        return 'bg-red-50 text-red-700'
      case 'Editor':
        return 'bg-blue-50 text-blue-700'
      case 'Viewer':
        return 'bg-gray-50 text-gray-700'
      default:
        return 'bg-gray-50 text-gray-700'
    }
  }

  return (
    <div className="flex-1 space-y-6 overflow-auto p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Members & Permissions</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage team members and control access to your workspace
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Invite Member
        </Button>
      </div>

      <div className="space-y-6">
        {/* Current Members */}
        <Card className="border border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5" />
              Current Members
            </CardTitle>
            <CardDescription>{members.length} members in workspace</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between rounded-lg border border-border/50 p-3 hover:border-primary/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{member.avatar}</div>
                    <div>
                      <p className="font-medium text-foreground">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.email}</p>
                      <p className="text-xs text-muted-foreground mt-1">Joined {member.joinedDate}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`rounded-full px-2.5 py-1 text-xs font-medium ${getRoleColor(member.role)}`}>
                      {member.role}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem className="gap-2">
                          <Shield className="h-4 w-4" />
                          Change Role
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 text-destructive">
                          <Trash2 className="h-4 w-4" />
                          Remove Member
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pending Invites */}
        {pendingInvites.length > 0 && (
          <Card className="border border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Mail className="h-5 w-5" />
                Pending Invitations
              </CardTitle>
              <CardDescription>{pendingInvites.length} pending invite{pendingInvites.length !== 1 ? 's' : ''}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingInvites.map((invite) => (
                  <div key={invite.id} className="flex items-center justify-between rounded-lg border border-border/50 border-dashed p-3">
                    <div>
                      <p className="font-medium text-foreground">{invite.email}</p>
                      <p className="text-xs text-muted-foreground">Invited {invite.invitedDate}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`rounded-full px-2.5 py-1 text-xs font-medium ${getRoleColor(invite.role)}`}>
                        {invite.role}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem className="gap-2">
                            Resend Invite
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive">
                            <Trash2 className="h-4 w-4" />
                            Cancel Invite
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Roles Information */}
        <Card className="border border-border bg-muted/30">
          <CardHeader>
            <CardTitle className="text-base">Role Permissions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm">
              <p className="font-medium text-foreground mb-2">Admin</p>
              <p className="text-muted-foreground text-xs">Full access • Manage members • Configure integrations</p>
            </div>
            <div className="text-sm border-t border-border/50 pt-3">
              <p className="font-medium text-foreground mb-2">Editor</p>
              <p className="text-muted-foreground text-xs">Create agents • Modify documents • Approve workflows</p>
            </div>
            <div className="text-sm border-t border-border/50 pt-3">
              <p className="font-medium text-foreground mb-2">Viewer</p>
              <p className="text-muted-foreground text-xs">View-only access • View agents • View documents</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
