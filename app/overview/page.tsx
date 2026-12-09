import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { UpcomingHolidays } from "@/components/upcoming-holidays";
import { requireUser } from "@/lib/auth/session";
import { HOLIDAYS } from "@/lib/data/holidays";
import { MODULES } from "@/lib/data/nav";

export default async function OverviewPage() {
  const user = await requireUser();
  const firstName = user.full_name.split(" ")[0];
  const optional = [user.phone, user.start_date, user.bio];
  const complete = Math.round(((5 + optional.filter(Boolean).length) / (5 + optional.length)) * 100);

  return (
    <>
      <section className="hero">
        <BrandMark className="hero__mark" id="hero-mark" />
        <h1 className="hero__title">
          Welcome back, <span>{firstName}</span>
        </h1>
        <p className="hero__lead">Where do you want to go?</p>
        {complete < 100 ? (
          <Link className="hero__nudge" href="/pims">
            Your profile is {complete}% complete <ArrowRight aria-hidden="true" />
          </Link>
        ) : null}
      </section>

      <nav className="grid tiles" aria-label="Shortcuts">
        {MODULES.map((module) => {
          const Icon = module.icon;
          return (
            <Link key={module.href} className="card tile" href={module.href}>
              <span className="module__icon">
                <Icon aria-hidden="true" />
              </span>
              <span className="tile__title">{module.label}</span>
              <ArrowUpRight className="tile__arrow" aria-hidden="true" />
            </Link>
          );
        })}
      </nav>

      <UpcomingHolidays holidays={HOLIDAYS} limit={3} />
    </>
  );
}
