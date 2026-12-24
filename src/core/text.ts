// Invisible characters that come along when a number is copied from a chat or
// a contact card, most of all around numbers inside Arabic text. They mark
// the reading direction, and would make a correct number look wrong.
const INVISIBLE = /[\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;

/** Drops invisible direction marks. */
export function stripMarks(text: string): string {
  return text.replace(INVISIBLE, "");
}

/** Arabic (٠-٩) and Persian (۰-۹) digits as 0-9. Everything else stays. */
export function toAsciiDigits(text: string): string {
  // The low four bits of both ranges are the digit's value.
  return text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) =>
    String(digit.charCodeAt(0) & 0xf),
  );
}
