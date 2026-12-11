"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string[]>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setFields({});

    const body = Object.fromEntries(new FormData(e.currentTarget));

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        setFields(data.fields ?? {});
        return;
      }

      router.replace("/dashboard");
      router.refresh();

    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const input = (name: string, label: string, type = "text") => (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>

      <Input
        id={name}
        name={name}
        type={type}
        autoComplete={name === "password" ? "current-password" : "email"}
        required
      />

      {fields[name] && (
        <p className="text-sm text-red-600">
          {fields[name][0]}
        </p>
      )}
    </div>
  );

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form
        onSubmit={onSubmit}
        className="glass w-full max-w-md space-y-4 rounded-[28px] p-7"
      >
        <div className="space-y-1 text-center">
          <p className="text-sm font-medium text-[#3ddc84]">gather</p>
          <h1 className="text-2xl font-semibold">
            Login to your organization
          </h1>
        </div>

        {input("email", "Email", "email")}
        {input("password", "Password", "password")}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Logging in..." : "Log in"}
        </Button>

        <p className="text-center text-sm text-white/70">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-medium text-[#3ddc84]">
            Sign up
          </Link>
        </p>
      </form>
    </main>
  );
}