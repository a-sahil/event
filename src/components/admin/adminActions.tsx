"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

function useToggle(url: string) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(body: object, confirmMsg: string) {
    if (!window.confirm(confirmMsg)) return;
    setBusy(true); setError("");
    const res = await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error);
    router.refresh();
  }
  return { run, busy, error };
}

export function OrgToggle({ id, name, active }: { id: string; name: string; active: boolean }) {
  const { run, busy, error } = useToggle(`/api/admin/organizations/${id}`);
  return (
    <div className="space-y-1">
      <Button
        size="sm" variant={active ? "outline" : "default"} disabled={busy}
        onClick={() => run({ active: !active }, active
          ? `Deactivate "${name}"? They will be logged out and their public event pages will stop working.`
          : `Reactivate "${name}"?`)}
      >
        {busy ? "Saving..." : active ? "Deactivate" : "Reactivate"}
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function EventTakedown({ id, name, takenDown }: { id: string; name: string; takenDown: boolean }) {
  const { run, busy, error } = useToggle(`/api/admin/events/${id}`);
  return (
    <div className="space-y-1">
      <Button
        size="sm" variant={takenDown ? "default" : "destructive"} disabled={busy}
        onClick={() => run({ takenDown: !takenDown }, takenDown
          ? `Restore "${name}"? Its public page will be visible again if it is published.`
          : `Take down "${name}"? The public page and registrations stop immediately.`)}
      >
        {busy ? "Saving..." : takenDown ? "Restore" : "Take down"}
      </Button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}