"use client";

import { useActionState, type ReactNode } from "react";
import { sendPhone } from "./actions";
import type { Texts } from "./texts";

/** A form around the field, to show what the server got. */
export function SendForm({ texts, children }: { texts: Texts; children: ReactNode }) {
  const [reply, action, isSending] = useActionState(sendPhone, null);
  return (
    <form action={action}>
      {children}
      <button
        disabled={isSending}
        className="mt-4 h-11 cursor-pointer rounded-lg bg-ink px-5 font-medium text-white outline-offset-2 hover:bg-ink/85 focus-visible:outline-2 disabled:opacity-60"
      >
        {isSending ? texts.sending : texts.send}
      </button>
      <p role="status" className="mt-4 min-h-6">
        {reply &&
          (reply.phone ? (
            <>
              {texts.sent} <bdi className="font-mono font-semibold">{reply.phone}</bdi>
            </>
          ) : (
            texts.refused
          ))}
      </p>
    </form>
  );
}
