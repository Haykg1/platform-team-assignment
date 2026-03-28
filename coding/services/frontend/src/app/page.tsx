'use client';

import { EventPipelineSection } from '@/components/home/event-pipeline-section';
import { PageHeader } from '@/components/home/page-header';
import { WelcomeSection } from '@/components/home/welcome-section';
import { useMoonshotDashboard } from '@/hooks/use-moonshot-dashboard';

export default function HomePage() {
  const {
    welcome,
    welcomeMeta,
    eventPayload,
    fetchError,
    sseConnected,
  } = useMoonshotDashboard();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16">
      <PageHeader />
      <WelcomeSection
        welcome={welcome}
        welcomeMeta={welcomeMeta}
        fetchError={fetchError}
      />
      <EventPipelineSection
        eventPayload={eventPayload}
        sseConnected={sseConnected}
      />
    </main>
  );
}
