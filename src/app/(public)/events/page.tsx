import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";

import { PageHero } from "@/components/public/page-hero";
import { Reveal } from "@/components/public/reveal";
import { Section, SectionHeading } from "@/components/public/section";
import { CTABanner } from "@/components/public/cta-banner";
import { EventCard } from "@/components/public/event-card";
import { EmptyState } from "@/components/admin/empty-state";
import { isEventOver } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Events | Adeyinka Bakare Fellowship",
  description: "Stay updated with upcoming events, workshops, and activities from ABF.",
};

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

async function getEvents() {
  try {
    const response = await fetch(`${SITE_URL}/api/public/events`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    return data.success ? data.data : [];
  } catch (error) {
    console.error("Error fetching events:", error);
    return [];
  }
}

export default async function EventsPage() {
  const all = await getEvents();
  const upcoming = all
    .filter((event: any) => !isEventOver(event))
    .sort((a: any, b: any) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());
  const past = all
    .filter((event: any) => isEventOver(event))
    .sort((a: any, b: any) => new Date(b.start_at).getTime() - new Date(a.start_at).getTime());

  return (
    <>
      <PageHero
        eyebrow="Events"
        title="Upcoming Events"
        description="Join us for workshops, seminars, and networking events designed to enhance your skills and connect you with opportunities."
      />

      <Section>
        {upcoming.length === 0 ? (
          <Reveal>
            <EmptyState
              title="No upcoming events"
              description="Check back soon for updates on our upcoming events and activities."
            />
          </Reveal>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {upcoming.map((event: any, index: number) => (
              <Reveal key={event.id} delay={index * 0.08}>
                <EventCard event={event} />
              </Reveal>
            ))}
          </div>
        )}

        {/* Finished events stay out of sight until asked for, so they add no visual weight. */}
        {past.length > 0 && (
          <details className="group mt-12 border-t border-border pt-6">
            <summary className="mx-auto flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-full px-4 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              Past events ({past.length})
              <ChevronDown className="size-4 transition-transform duration-300 group-open:rotate-180" aria-hidden />
            </summary>
            <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {past.map((event: any) => (
                <EventCard key={event.id} event={event} past />
              ))}
            </div>
          </details>
        )}
      </Section>

      <CTABanner
        title="Want to host an event?"
        description="Connect with us to organize workshops, seminars, or networking sessions."
        primary={{ label: "Contact Us", href: "/contact" }}
        secondary={{ label: "Join ABF", href: "/get-involved" }}
      />
    </>
  );
}
