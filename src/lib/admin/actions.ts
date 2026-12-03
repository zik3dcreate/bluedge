"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { isAdminAuthorized } from "@/lib/admin/auth";
import { SUBMISSION_TYPES, type SubmissionType } from "@/lib/admin/filters";
import { setSubmissionStatus } from "@/lib/admin/queries";

/**
 * Updates a submission's status from the admin table. Middleware already
 * guards /admin, but server actions are callable by ID, so auth is checked again.
 */
export async function updateSubmissionStatus(formData: FormData): Promise<void> {
  if (!isAdminAuthorized((await headers()).get("authorization"))) {
    throw new Error("Unauthorised");
  }
  const type = String(formData.get("type"));
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!(SUBMISSION_TYPES as readonly string[]).includes(type) || !id) return;
  await setSubmissionStatus(type as SubmissionType, id, status);
  revalidatePath("/admin/leads");
}
