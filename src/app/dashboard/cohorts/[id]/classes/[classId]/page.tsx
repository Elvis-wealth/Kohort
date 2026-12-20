import { redirect } from "next/navigation";

export default async function EditClassRedirectPage({
  params,
}: Readonly<{ params: Promise<{ id: string; classId: string }> }>) {
  const { id, classId } = await params;
  redirect(`/dashboard/cohorts/${id}?class=${classId}`);
}
