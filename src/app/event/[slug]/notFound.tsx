import Link from "next/link";

export default function EventNotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold">Event not found</h1>
        <p className="text-muted-foreground">This event doesn&apos;t exist or isn&apos;t available right now.</p>
        <Link href="/" className="underline">Go to home</Link>
      </div>
    </main>
  );
}