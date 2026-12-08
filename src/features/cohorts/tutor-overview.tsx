import type { TutorOverviewData } from "./tutor-overview-data";
import {
  OverviewAlertsCard,
  OverviewCohortsGrid,
  OverviewHeader,
  OverviewNextClassesCard,
} from "./tutor-overview-sections";

export function TutorOverview({
  data,
  userName,
}: Readonly<{ data: TutorOverviewData; userName: string }>) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-6 px-[clamp(16px,3vw,40px)] pt-6 pb-12">
      <OverviewHeader
        cohortsCount={data.cohortsCount}
        learnersCount={data.learnersCount}
        userName={userName}
      />
      <div className="flex flex-wrap items-stretch gap-4">
        <OverviewAlertsCard alerts={data.alerts} />
        <OverviewNextClassesCard classes={data.nextClasses} />
      </div>
      {data.cohorts.length > 0 ? (
        <OverviewCohortsGrid cohorts={data.cohorts} />
      ) : null}
    </div>
  );
}
