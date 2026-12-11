import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Pager({ base, params, page, pages }: {
  base: string; params: Record<string, string>; page: number; pages: number;
}) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const s = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, page: String(p) })) if (v) s.set(k, v);
    return `${base}?${s}`;
  };
  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <Button asChild variant="outline" size="sm" className={page === 1 ? "pointer-events-none opacity-50" : ""}>
        <Link href={href(page - 1)} aria-disabled={page === 1}>← Previous</Link>
      </Button>
      <span>Page {page} of {pages}</span>
      <Button asChild variant="outline" size="sm" className={page === pages ? "pointer-events-none opacity-50" : ""}>
        <Link href={href(page + 1)} aria-disabled={page === pages}>Next →</Link>
      </Button>
    </div>
  );
}