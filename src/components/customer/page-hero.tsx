import Link from "next/link";
import { ChevronRight } from "lucide-react";

type Crumb = { label: string; href?: string };

/** The plain header that opens every inner page: where you are, the page title and a line about it. */
export function PageHero({ eyebrow, title, subtitle, crumbs = [], children, action, compact = false }: { eyebrow?: string; title: string; subtitle?: string; crumbs?: Crumb[]; children?: React.ReactNode; action?: React.ReactNode; compact?: boolean }) {
  return (
    <section className="border-b bg-card">
      <div className={`mx-auto px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32 ${compact ? "py-4 sm:py-5" : "py-5 sm:py-7"}`}>
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-1 text-xs text-muted-foreground sm:text-sm">
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1">
                {index > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
                {crumb.href ? <Link href={crumb.href} className="transition hover:text-primary">{crumb.label}</Link> : <span className="font-medium text-foreground">{crumb.label}</span>}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && crumbs.length === 0 && <p className="mb-1 text-sm font-semibold text-primary">{eyebrow}</p>}
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-1.5 max-w-3xl text-sm text-muted-foreground sm:text-base">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        {children && <div className="mt-3">{children}</div>}
      </div>
    </section>
  );
}
