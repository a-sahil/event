import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentOrg } from "@/lib/auth";
import { LogoutButton } from "@/components/logoutButton";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const org = await getCurrentOrg();
  if (!org) redirect("/api/auth/clear");

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            {org.logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={org.logoUrl} alt="" className="h-8 w-8 rounded object-cover" />
            )}
            <span className="truncate">{org.name}</span>
          </Link>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">{children}</main>
    </div>
  );
}