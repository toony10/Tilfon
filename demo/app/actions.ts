"use server";

import { toE164 } from "tilfon/core";

export type Answer = {
  /** What arrived. */
  sent: string;
  /** The number in it, or null when it isn't one. */
  phone: string | null;
  time: number;
};

export async function sendPhone(form: FormData): Promise<Answer> {
  const sent = String(form.get("phone") ?? "").slice(0, 40);
  // The field only sends complete numbers, but anyone can post anything to a
  // server, so it checks for itself.
  return { sent, phone: toE164(sent), time: Date.now() };
}
