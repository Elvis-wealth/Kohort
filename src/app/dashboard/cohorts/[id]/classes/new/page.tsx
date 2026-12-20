import { redirect } from "next/navigation";

export default async function NewClassRedirectPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  redirect(`/dashboard/cohorts/${id}?class=new`);
}
