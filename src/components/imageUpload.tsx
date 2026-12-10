"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  label: string;
  value: string;
  onChange: (url: string) => void;
  purpose: "org-logo" | "event";
  name?: string; // renders a hidden input (handy for plain <form>s)
};

export function ImageUpload({ label, value, onChange, purpose, name }: Props) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) return setErr("Image must be under 4 MB");
    setBusy(true); setErr("");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("purpose", purpose);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setErr(data.error);
    onChange(data.url);
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      {name && <input type="hidden" name={name} value={value} />}
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="h-28 w-full max-w-xs rounded-md border object-cover" />
      )}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={busy}
          nativeButton={false}
          className={busy ? "pointer-events-none opacity-50" : undefined}
          render={<label className="cursor-pointer" />}
        >
          {busy ? "Uploading..." : value ? "Replace" : "Upload"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={busy}
            onChange={onFile}
          />
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>Remove</Button>
        )}
      </div>
      {err && <p className="text-sm text-red-600">{err}</p>}
    </div>
  );
}