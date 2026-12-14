'use client';

import {
  HiOutlineHeart,
  HiOutlineChartBar,
  HiOutlinePresentationChartLine,
} from 'react-icons/hi';
import { SectionNavPage } from '@/components/ui/layout';
import { ScrollReveal } from '@/components/ui/motion';
import { CollapsibleSection } from '@/components/features/namespace/workspace/components/CollapsibleSection';
import type { SectionDef } from '@/components/features/namespace/WorkspaceSectionNav';
import type { AnalyticsSeeds } from '@/lib/analytics/seed';
import { OpsHealthSection, MetricsSection, InsightsSection } from './sections';

const ANALYTICS_SECTIONS: SectionDef[] = [
  { id: 'section-opshealth', label: 'Ops Health', icon: HiOutlineHeart },
  { id: 'section-metrics', label: 'Execution Metrics', icon: HiOutlineChartBar },
  { id: 'section-insights', label: 'Insights', icon: HiOutlinePresentationChartLine },
];

interface AnalyticsDashboardProps {
  namespace: string;
  /** First-load data fetched by the page; sections fetch for themselves without it. */
  seeds?: AnalyticsSeeds;
}

export default function AnalyticsDashboard({ namespace, seeds }: AnalyticsDashboardProps) {
  return (
    <SectionNavPage sections={ANALYTICS_SECTIONS}>
      <ScrollReveal index={0}>
        <CollapsibleSection
          id="section-opshealth"
          title="Ops Health"
          description="Run reliability and trend diagnostics."
          icon={HiOutlineHeart}
          defaultOpen
        >
          <OpsHealthSection namespace={namespace} seeds={seeds} />
        </CollapsibleSection>
      </ScrollReveal>

      <ScrollReveal index={1}>
        <CollapsibleSection
          id="section-metrics"
          title="Execution Metrics"
          description="Run execution timing, cost-relevant breakdowns, and distribution."
          icon={HiOutlineChartBar}
          defaultOpen
        >
          <MetricsSection namespace={namespace} seeds={seeds} />
        </CollapsibleSection>
      </ScrollReveal>

      <ScrollReveal index={2}>
        <CollapsibleSection
          id="section-insights"
          title="Insights"
          description="Tenant analytics — throughput, latency, run outcomes, and top contributors."
          icon={HiOutlinePresentationChartLine}
          defaultOpen
        >
          <InsightsSection namespace={namespace} seeds={seeds} />
        </CollapsibleSection>
      </ScrollReveal>
    </SectionNavPage>
  );
}
