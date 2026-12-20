import type { Metadata } from "next";
import { connection } from "next/server";
import { KohortPage } from "@/features/cohorts/kohort-page";
import {
  KohortPageEdgeState,
  KohortPageNotFound,
} from "@/features/cohorts/kohort-page-edge";
import { getPublicKohortPageData } from "@/features/cohorts/kohort-page-query";

export const instant = false;

export async function generateMetadata({
  params,
}: Readonly<{
  params: Promise<{ tutor: string; cohort: string }>;
}>): Promise<Metadata> {
  await connection();
  const { tutor, cohort } = await params;
  const data = await getPublicKohortPageData(tutor, cohort);
  if (!data) {
    return { title: "Page not found · Kohorts" };
  }

  const title = `${data.title} — ${data.priceFormatted}`;
  const description = `${data.datesLabel} · ${data.scheduleSummary} · with ${data.tutorName}. ${data.description}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function PublicKohortPage({
  params,
}: Readonly<{ params: Promise<{ tutor: string; cohort: string }> }>) {
  await connection();
  const { tutor, cohort } = await params;
  const data = await getPublicKohortPageData(tutor, cohort);

  if (!data) {
    return <KohortPageNotFound />;
  }

  if (data.state !== "open") {
    return <KohortPageEdgeState data={data} />;
  }

  return <KohortPage data={data} />;
}
