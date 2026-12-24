import type { ComponentPropsWithoutRef } from "react";
import type { CountryCode } from "../core/countries.js";
import { cx, usePhoneContext } from "./context.js";

export type CountryFlagProps = Omit<ComponentPropsWithoutRef<"img">, "src"> & {
  /** The country to show. The selected one by default. */
  country?: CountryCode;
};

export function flagSrc(flagUrl: string, country: CountryCode): string {
  return flagUrl.replace("{code}", country);
}

/** A country's flag. Decorative: the country is always named in text too. */
export function CountryFlag({ country, className, ...props }: CountryFlagProps) {
  const phone = usePhoneContext();
  return (
    <img
      alt=""
      width={21}
      height={14}
      decoding="async"
      {...props}
      src={flagSrc(phone.flagUrl, country ?? phone.country)}
      className={cx("tilfon-flag", phone.classNames.flag, className)}
    />
  );
}
