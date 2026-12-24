"use client";

import { useState, useTransition } from "react";
import { PhoneInput } from "tilfon";
import { sendPhone, type Answer } from "../actions";

/** Not a phone number, and not something the field would send. */
const WRONG = "050 123";

/** A real form. The server's answers pile up beside it as phone messages. */
export function Desk() {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isSending, startSending] = useTransition();

  async function send(form: FormData) {
    const answer = await sendPhone(form);
    setAnswers((before) => [...before, answer].slice(-3));
  }

  function skipBrowser() {
    const form = new FormData();
    form.set("phone", WRONG);
    startSending(() => send(form));
  }

  return (
    <div className="scene desk">
      <div>
        <div className="section-words">
          <h2>Send it, and check it again on the server</h2>
          <p>
            The field sends the number under the <code>name</code> you give it. The browser holds
            back an empty or wrong one, as it does with an email address, and the same check runs
            on your server.
          </p>
        </div>
        <form action={send} className="desk-form">
          <label htmlFor="form-phone">Mobile number</label>
          <PhoneInput id="form-phone" name="phone" required />
          <button className="button" disabled={isSending}>
            Send
          </button>
          <button type="button" className="desk-skip" disabled={isSending} onClick={skipBrowser}>
            Send “{WRONG}” past the browser
          </button>
        </form>
      </div>
      <div role="status" className="desk-slips">
        <Slip />
        {answers.map((answer) => (
          <Slip key={answer.time} answer={answer} />
        ))}
      </div>
    </div>
  );
}

function Slip({ answer }: { answer?: Answer }) {
  return (
    <div className="slip">
      <h3>Phone message</h3>
      <dl>
        <dt>Received</dt>
        <dd>{answer?.sent}</dd>
        <dt>toE164</dt>
        <dd>{answer && JSON.stringify(answer.phone)}</dd>
        <dt>Time</dt>
        <dd>{answer && new Date(answer.time).toLocaleTimeString("en", { timeStyle: "short" })}</dd>
      </dl>
      <p>
        {!answer && "The server’s answer lands here."}
        {answer && (answer.phone ? "A valid number, ready to save." : "Not a valid number, so nothing to save.")}
      </p>
    </div>
  );
}
