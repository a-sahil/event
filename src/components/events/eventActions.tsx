"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type Action = "publish" | "unpublish" | "close" | "reopen" | "cancel";
type Props = { eventId: string; status: string; registrationClosed: boolean; isTakenDown: boolean };

export function EventActions({ eventId, status, registrationClosed, isTakenDown }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const cancelled = status === "CANCELLED";

  async function call(key: string, req: () => Promise<Response>, confirmMsg?: string, after?: () => void) {
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    setBusy(key); setError("");
    const res = await req();
    const data = await res.json();
    setBusy("");
    if (!res.ok) return setError(data.error);
    after ? after() : router.refresh();
  }

  const run = (action: Action, confirmMsg?: string) =>
    call(action, () => fetch(`/api/events/${eventId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    }), confirmMsg);

  const remove = () =>
    call("delete", () => fetch(`/api/events/${eventId}`, { method: "DELETE" }),
      "Delete this event and all its registrations? This cannot be undone.",
      () => { router.push("/dashboard"); router.refresh(); });

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {!cancelled && status !== "PUBLISHED" && (
          <Button onClick={() => run("publish")} disabled={!!busy || isTakenDown}>
            {busy === "publish" ? "Publishing..." : "Publish"}
          </Button>
        )}
        {status === "PUBLISHED" && (
          <Button variant="outline" onClick={() => run("unpublish")} disabled={!!busy}>Unpublish</Button>
        )}
        {!cancelled && (registrationClosed
          ? <Button variant="outline" onClick={() => run("reopen")} disabled={!!busy}>Reopen registrations</Button>
          : <Button variant="outline" onClick={() => run("close")} disabled={!!busy}>Close registrations</Button>)}
        {!cancelled && (
          <Button variant="outline" onClick={() => run("cancel", "Cancel this event? Registrations will stop and the page will show it as cancelled.")} disabled={!!busy}>
            Cancel event
          </Button>
        )}
        <Button variant="destructive" onClick={remove} disabled={!!busy}>
          {busy === "delete" ? "Deleting..." : "Delete"}
        </Button>
      </div>
      {isTakenDown && <p className="text-sm text-red-600">This event was removed by the platform admin.</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}