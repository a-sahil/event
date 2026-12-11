"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string[]>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setError(""); setFields({});
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error); setFields(data.fields ?? {}); return; }
    router.push("/dashboard");
    router.refresh();
  }

  const input = (name: string, label: string, type = "text") => (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} required />
      {fields[name] && <p className="text-sm text-red-600">{fields[name][0]}</p>}
    </div>
  );

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form onSubmit={onSubmit} className="glass w-full max-w-md space-y-4 rounded-[28px] p-7">
        <div className="space-y-1 text-center">
          <p className="text-sm font-medium text-[#3ddc84]">gather</p>
          <h1 className="text-2xl font-semibold">Create your organization</h1>
        </div>
        {input("name", "Organization name")}
        {input("email", "Email", "email")}
        {input("phone", "Phone", "tel")}
        {input("password", "Password", "password")}
        <div className="space-y-1">
          <Label htmlFor="description">Description (optional)</Label>
          <Textarea id="description" name="description" rows={3} />
        </div>
        {fields.description && <p className="text-sm text-red-600">{fields.description[0]}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Creating account..." : "Sign up"}
        </Button>
        <p className="text-center text-sm text-white/70">
          Already registered? <Link href="/login" className="font-medium text-[#3ddc84]">Log in</Link>
        </p>
      </form>
    </main>
  );
}