"use server";

import { toE164 } from "tilfon/core";

export type Reply = { phone: string | null };

export async function sendPhone(_: Reply | null, form: FormData): Promise<Reply> {
  // The field only sends complete numbers, but anyone can post anything to a
  // server, so it checks for itself.
  return { phone: toE164(form.get("phone")) };
}
