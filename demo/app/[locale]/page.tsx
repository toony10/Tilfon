import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PhoneInput } from "tilfon";
import { SendForm } from "./send-form";
import { StackedPhone } from "./stacked-phone";
import { isLocale, texts } from "./texts";
import { TryIt } from "./try-it";

export default async function Page({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = texts[locale];
  const other = locale === "ar" ? "en" : "ar";

  return (
    <>
      <header className="bg-directory">
        <div className="mx-auto flex max-w-6xl items-baseline justify-between px-5 py-5 sm:px-8">
          <span className="text-2xl font-bold">{t.name}</span>
          <Link
            href={`/${other}`}
            lang={other}
            hrefLang={other}
            className="font-medium underline-offset-4 hover:underline"
          >
            {t.otherLanguage}
          </Link>
        </div>
      </header>

      <main>
        <section className="bg-directory pt-10 pb-16 sm:pt-14 sm:pb-24">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <h1 className="mx-auto max-w-xl text-center text-4xl leading-[1.15] font-bold text-balance sm:text-5xl sm:leading-[1.15]">
              {t.title}
            </h1>
            <p className="mx-auto mt-4 mb-8 max-w-lg text-center text-lg text-pretty sm:mb-10">
              {t.intro}
            </p>
            <TryIt locale={locale} texts={t} />
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2">
          <div>
            <Heading>{t.formTitle}</Heading>
            <p className="mt-3 mb-8 max-w-md text-lg text-pretty">{t.formIntro}</p>
            <SendForm texts={t}>
              <label htmlFor="phone" className="mb-2 block font-medium">
                {t.phone}
              </label>
              <PhoneInput id="phone" name="phone" locale={locale} required />
            </SendForm>
          </div>
          <Code>{FORM_CODE}</Code>
        </section>

        <section className="bg-ink/5 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Heading>{t.looksTitle}</Heading>
            <p className="mt-3 max-w-md text-lg text-pretty">{t.looksIntro}</p>
            <div className="mt-12 grid gap-6">
              <Look name={t.variables} code={VARIABLES_CODE} className="bg-white">
                <PhoneInput locale={locale} className="green-phone" />
              </Look>
              <Look name={t.classes} code={CLASSES_CODE} className="bg-ink text-white">
                <PhoneInput
                  locale={locale}
                  classNames={{
                    field: "rounded-none border-0 border-b-2 shadow-none",
                    countryButton: "border-0 ps-0",
                  }}
                />
              </Look>
              <Look name={t.parts} code={PARTS_CODE} className="bg-directory">
                <StackedPhone locale={locale} label={t.phone} />
              </Look>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <Heading>{t.limitsTitle}</Heading>
          <div className="mt-10 grid gap-10">
            <Limit name={t.gulf} code={'countries={["SA", "AE", "KW", "QA", "BH", "OM"]}'}>
              <PhoneInput locale={locale} countries={["SA", "AE", "KW", "QA", "BH", "OM"]} />
            </Limit>
            <Limit name={t.egypt} code={'countries={["EG"]}'}>
              <PhoneInput locale={locale} countries={["EG"]} />
            </Limit>
            <Limit name={t.ownError} code={`error="${t.taken}"`}>
              <PhoneInput locale={locale} defaultValue="+966512345678" error={t.taken} />
            </Limit>
          </div>
        </section>

      </main>

      <footer className="mx-auto max-w-6xl px-5 pb-12 sm:px-8">{t.license}</footer>
    </>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="text-3xl leading-tight font-bold text-balance sm:text-4xl">{children}</h2>;
}

function Look({
  name,
  code,
  className,
  children,
}: {
  name: string;
  code: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`grid items-center gap-x-16 gap-y-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-[1fr_1.2fr] ${className}`}
    >
      <div>
        <h3 className="mb-6 text-xl font-semibold">{name}</h3>
        {children}
      </div>
      <Code>{code}</Code>
    </div>
  );
}

function Limit({ name, code, children }: { name: string; code: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2">
      <div className="min-w-0">
        <h3 className="mb-2 text-xl font-semibold">{name}</h3>
        <Code>{code}</Code>
      </div>
      <div>{children}</div>
    </div>
  );
}

function Code({ children }: { children: string }) {
  return (
    <pre
      dir="ltr"
      tabIndex={0}
      className="min-w-0 overflow-x-auto text-left font-mono text-sm leading-relaxed"
    >
      <code>{children}</code>
    </pre>
  );
}

const FORM_CODE = `import { PhoneInput } from "tilfon";
import { toE164 } from "tilfon/core";

async function save(form: FormData) {
  "use server";
  const phone = toE164(form.get("phone"));
  if (!phone) return;
  // Save it: "+966512345678"
}

export default function Page() {
  return (
    <form action={save}>
      <label htmlFor="phone">Mobile number</label>
      <PhoneInput id="phone" name="phone" required />
      <button>Send number</button>
    </form>
  );
}`;

const VARIABLES_CODE = `.green-phone {
  --tilfon-accent: #11624a;
  --tilfon-radius: 999px;
  --tilfon-height: 3.25rem;
  --tilfon-button-background: #11624a1a;
}

<PhoneInput className="green-phone" />`;

const CLASSES_CODE = `<PhoneInput
  classNames={{
    field: "rounded-none border-0 border-b-2 shadow-none",
    countryButton: "border-0 ps-0",
  }}
/>`;

const PARTS_CODE = `<PhoneRoot>
  <CountryButton>
    <CountryFlag />
    <CountryName />
  </CountryButton>
  <NumberField />
  <CountryList />
  <PhoneError />
</PhoneRoot>

function CountryName() {
  const { countryName, dialCode } = usePhone();
  return <span>{countryName} {dialCode}</span>;
}`;
