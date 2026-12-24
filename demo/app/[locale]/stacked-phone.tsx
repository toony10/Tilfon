"use client";

import {
  CountryButton,
  CountryFlag,
  CountryList,
  NumberField,
  PhoneError,
  PhoneRoot,
  usePhone,
} from "tilfon";

/** The country above the number, instead of beside it. */
export function StackedPhone({ locale, label }: { locale: string; label: string }) {
  return (
    <PhoneRoot locale={locale}>
      <div className="divide-y divide-ink/20 rounded-xl border border-ink/20 bg-white">
        <CountryButton className="h-14 w-full rounded-t-xl px-4">
          <CountryFlag />
          <CountryName />
        </CountryButton>
        <NumberField aria-label={label} className="h-14 rounded-b-xl px-4" />
      </div>
      <CountryList />
      <PhoneError />
    </PhoneRoot>
  );
}

function CountryName() {
  const { countryName, dialCode } = usePhone();
  return (
    <>
      <span className="flex-1 truncate text-start">{countryName}</span>
      <span dir="ltr">{dialCode}</span>
    </>
  );
}
