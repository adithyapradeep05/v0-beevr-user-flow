"use client";

import { useState } from "react";
import { Mail, Plus, Shield, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Invite {
  email: string;
  role: string;
}

export default function DashboardInvitePage() {
  const [invites, setInvites] = useState<Invite[]>([
    { email: "", role: "contributor" },
  ]);
  const [isSending, setIsSending] = useState(false);
  const [sentCount, setSentCount] = useState(0);

  const addInvite = () => {
    setInvites([...invites, { email: "", role: "contributor" }]);
  };

  const removeInvite = (index: number) => {
    setInvites(invites.filter((_, i) => i !== index));
  };

  const updateInvite = (index: number, field: keyof Invite, value: string) => {
    const updated = [...invites];
    updated[index][field] = value;
    setInvites(updated);
  };

  const validInvites = invites.filter((invite) => invite.email.includes("@"));

  const handleSendInvites = async () => {
    setIsSending(true);
    await new Promise((resolve) => setTimeout(resolve, 700));
    setSentCount(validInvites.length);
    setInvites([{ email: "", role: "contributor" }]);
    setIsSending(false);
  };

  return (
    <div className="flex-1 space-y-6 overflow-auto p-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Invite Teammates
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Add people to your workspace and choose their starting permissions
        </p>
      </div>

      <Card className="max-w-3xl border border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <UserPlus className="h-5 w-5" />
            New invitations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {invites.map((invite, index) => (
              <div key={index} className="flex flex-col gap-3 sm:flex-row">
                <Input
                  type="email"
                  placeholder="teammate@company.com"
                  value={invite.email}
                  onChange={(event) =>
                    updateInvite(index, "email", event.target.value)
                  }
                  className="h-11 flex-1"
                />
                <Select
                  value={invite.role}
                  onValueChange={(value) => updateInvite(index, "role", value)}
                >
                  <SelectTrigger className="h-11 sm:w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="team-lead">Team Lead</SelectItem>
                    <SelectItem value="contributor">Contributor</SelectItem>
                    <SelectItem value="viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
                {invites.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeInvite(index)}
                    className="shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          <Button variant="outline" onClick={addInvite} className="mt-5 w-full">
            <Plus className="mr-2 h-4 w-4" />
            Add another
          </Button>

          <div className="mt-6 flex items-start gap-3 rounded-xl bg-muted/50 p-4">
            <Shield className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Workspace permissions can be changed later from Members &
              Permissions.
            </p>
          </div>

          {sentCount > 0 && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-success">
              <Mail className="h-4 w-4" />
              Queued {sentCount} invitation{sentCount !== 1 ? "s" : ""}.
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleSendInvites}
              disabled={isSending || validInvites.length === 0}
            >
              {isSending ? "Sending..." : "Send invites"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
