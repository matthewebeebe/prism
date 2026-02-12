"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { joinProject } from "@/lib/firestore";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface Props {
  initialCode?: string;
}

export function JoinProjectForm({ initialCode = "" }: Props) {
  const router = useRouter();
  const { user } = useAuth();
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError("");
    setLoading(true);

    try {
      const projectId = await joinProject(code.trim(), user.uid);
      if (!projectId) {
        setError("No project found with that invite code.");
        return;
      }
      router.push(`/projects/${projectId}/matrix`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to join project");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Invite Code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Enter the 8-character code"
        required
        autoFocus
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" loading={loading}>
        Join Project
      </Button>
    </form>
  );
}
