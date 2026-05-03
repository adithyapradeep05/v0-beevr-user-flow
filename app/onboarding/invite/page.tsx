"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Brain, ArrowRight, Plus, X, Users, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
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

export default function InvitePage() {
  const router = useRouter();
  const [invites, setInvites] = useState<Invite[]>([{ email: "", role: "contributor" }]);
  const [isLoading, setIsLoading] = useState(false);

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

  const handleSendInvites = async () => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    router.push("/onboarding/building");
  };

  const handleSkip = () => {
    router.push("/onboarding/building");
  };

  const validInvites = invites.filter((i) => i.email.includes("@"));

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="h-2 w-16 rounded-full bg-primary" />
          <div className="h-2 w-16 rounded-full bg-primary" />
          <div className="h-2 w-16 rounded-full bg-primary" />
          <div className="h-2 w-16 rounded-full bg-muted" />
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Brain className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            Invite your teammates
          </h1>
          <p className="text-muted-foreground mt-1">
            Beevr works best when your whole team is connected
          </p>
        </div>

        {/* Invites */}
        <div className="bg-card rounded-2xl border border-border p-8 shadow-lg">
          <div className="space-y-4 mb-6">
            {invites.map((invite, index) => (
              <div key={index} className="flex gap-3">
                <Input
                  type="email"
                  placeholder="teammate@company.com"
                  value={invite.email}
                  onChange={(e) => updateInvite(index, "email", e.target.value)}
                  className="flex-1 h-11"
                />
                <Select
                  value={invite.role}
                  onValueChange={(value) => updateInvite(index, "role", value)}
                >
                  <SelectTrigger className="w-40 h-11">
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

          <Button
            variant="outline"
            onClick={addInvite}
            className="w-full mb-6"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add another
          </Button>

          {/* Permission note */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-muted/50 mb-6">
            <Shield className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              Teammates can only access data and agents they&apos;re allowed to see.
              You can configure permissions later.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleSendInvites}
              className="flex-1 h-11"
              disabled={isLoading || validInvites.length === 0}
            >
              {isLoading ? (
                "Sending..."
              ) : (
                <>
                  <Users className="h-4 w-4 mr-2" />
                  Send {validInvites.length > 0 ? validInvites.length : ""}{" "}
                  invite{validInvites.length !== 1 ? "s" : ""}
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              onClick={handleSkip}
              className="text-muted-foreground"
            >
              Skip for now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
