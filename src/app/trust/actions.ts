"use server";

import { revalidatePath } from "next/cache";
import { fileReport, openDispute } from "@/lib/trust";

export async function fileReportAction(input: unknown) {
  const result = await fileReport(input);
  revalidatePath("/admin/reports");
  return result;
}

export async function openDisputeAction(input: unknown) {
  const result = await openDispute(input);
  revalidatePath("/admin/reports");
  return result;
}
