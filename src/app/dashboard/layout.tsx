import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentOrg } from "@/lib/auth";
import { LogoutButton } from "@/components/logoutButton";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const org = await getCurrentOrg();
  if (!org) redirect("/api/auth/clear");

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/35 backdrop-blur-xl">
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