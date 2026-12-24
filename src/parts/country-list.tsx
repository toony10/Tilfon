import {
  forwardRef,
  memo,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type SyntheticEvent,
} from "react";
import type { CountryCode } from "../core/countries.js";
import { countryList, searchCountries, type Country } from "../core/search.js";
import { cx, usePhoneContext } from "./context.js";
import { flagSrc } from "./country-flag.js";
import { CheckIcon, SearchIcon } from "./icons.js";
import { placeList } from "./place.js";

export type CountryListProps = Omit<ComponentPropsWithoutRef<"div">, "children">;

/** The popup with every country and a search. Only there while it's open. */
export const CountryList = forwardRef<HTMLDivElement, CountryListProps>(
  function CountryList(props, ref) {
    return usePhoneContext().isOpen ? <OpenList {...props} ref={ref} /> : null;
  },
);

const OpenList = forwardRef<HTMLDivElement, CountryListProps>(function OpenList(
  { className, onKeyDown, ...props },
  ref,
) {
  const phone = usePhoneContext();
  const { locale, labels, classNames, countries, topCountries, country } = phone;
  const { listId, setOpen, fieldRef, buttonRef, numberRef } = phone;
  const popupRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => popupRef.current as HTMLDivElement);

  const [all, topCount] = useMemo(() => {
    const offered = countryList(locale).filter(({ code }) => !countries || countries.includes(code));
    const top = topCountries.flatMap((code) => offered.find((entry) => entry.code === code) ?? []);
    return [[...top, ...offered.filter((entry) => !top.includes(entry))], top.length] as const;
  }, [locale, countries, topCountries]);

  const [query, setQuery] = useState("");
  const found = useMemo(() => searchCountries(all, query), [all, query]);
  const isSearching = found !== all;

  const selectedIndex = Math.max(
    all.findIndex(({ code }) => code === country),
    0,
  );
  const [active, setActive] = useState(selectedIndex);

  const optionsId = `${listId}-options`;
  const optionId = (code: CountryCode) => `${listId}-${code}`;
  const activeCountry = found[active];
  const activeId = activeCountry && optionId(activeCountry.code);

  // Opens on the selected country, in the browser's top layer: above
  // everything and cut off by nothing, yet still inside the field, so your
  // styles and the focus of a dialog around it keep working.
  useLayoutEffect(() => {
    const popup = popupRef.current;
    const anchor = fieldRef.current ?? buttonRef.current;
    const options = optionsRef.current;
    if (!popup || !anchor || !options) return;

    if (typeof popup.showPopover === "function" && !popup.matches(":popover-open")) {
      popup.showPopover();
    }
    placeList(popup, anchor);

    const option = options.querySelector("[data-active]")?.getBoundingClientRect();
    if (option) {
      const box = options.getBoundingClientRect();
      options.scrollTop += option.top + option.height / 2 - (box.top + box.height / 2);
    }
    // On a touch screen, focusing the search would bring up the keyboard and
    // cover half the list before anyone asked to type.
    const onTouch = window.matchMedia("(pointer: coarse)").matches;
    (onTouch ? options : searchRef.current)?.focus({ preventScroll: true });

    const follow = (event: Event) => {
      if (event.target instanceof Node && popup.contains(event.target)) return;
      placeList(popup, anchor);
    };
    document.addEventListener("scroll", follow, { capture: true, passive: true });
    window.addEventListener("resize", follow);
    window.visualViewport?.addEventListener("resize", follow);
    return () => {
      document.removeEventListener("scroll", follow, { capture: true });
      window.removeEventListener("resize", follow);
      window.visualViewport?.removeEventListener("resize", follow);
    };
  }, [fieldRef, buttonRef]);

  // Keeps the highlighted country in view. Moves the list only: the browser's
  // own scrollIntoView would move the page too.
  useLayoutEffect(() => {
    const options = optionsRef.current;
    const option = options?.querySelector("[data-active]")?.getBoundingClientRect();
    if (!options || !option) return;
    const box = options.getBoundingClientRect();
    if (option.top < box.top) options.scrollTop -= box.top - option.top;
    else if (option.bottom > box.bottom) options.scrollTop += option.bottom - box.bottom;
  }, [active, found]);

  // Closes when a click or the focus goes elsewhere.
  useEffect(() => {
    const closeIfOutside = ({ target, type }: Event) => {
      if (!(target instanceof Node)) return;
      if (popupRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      // The click is about to move the focus. Let it leave from the button:
      // the search is gone by then, and the field would never hear of it.
      if (type === "pointerdown") buttonRef.current?.focus({ preventScroll: true });
      setOpen(false);
    };
    document.addEventListener("pointerdown", closeIfOutside, true);
    document.addEventListener("focusin", closeIfOutside, true);
    return () => {
      document.removeEventListener("pointerdown", closeIfOutside, true);
      document.removeEventListener("focusin", closeIfOutside, true);
    };
  }, [buttonRef, setOpen]);

  function pick(code: CountryCode) {
    phone.setCountry(code);
    // On to the number, which is what comes next.
    numberRef.current?.focus();
    setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    const last = Math.max(found.length - 1, 0);
    switch (event.key) {
      case "ArrowDown":
        setActive(active >= last ? 0 : active + 1);
        break;
      case "ArrowUp":
        setActive(active <= 0 ? last : active - 1);
        break;
      case "Enter":
        if (activeCountry) pick(activeCountry.code);
        break;
      case "Escape":
        // Only this list, not a dialog around the field.
        event.stopPropagation();
        buttonRef.current?.focus();
        setOpen(false);
        break;
      case "Tab":
        (event.shiftKey ? buttonRef : numberRef).current?.focus();
        setOpen(false);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  return (
    <div
      role="dialog"
      aria-label={labels.countries}
      popover="manual"
      {...props}
      ref={popupRef}
      id={listId}
      className={cx("tilfon-list", classNames.list, className)}
      onKeyDown={handleKeyDown}
    >
      <div className={cx("tilfon-search", classNames.search)}>
        <SearchIcon />
        <input
          ref={searchRef}
          type="text"
          role="combobox"
          aria-label={labels.search}
          aria-expanded="true"
          aria-controls={optionsId}
          aria-activedescendant={activeId}
          aria-autocomplete="list"
          placeholder={labels.search}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            const typed = event.target.value;
            setQuery(typed);
            setActive(typed.trim() ? 0 : selectedIndex);
          }}
        />
      </div>
      <div
        ref={optionsRef}
        id={optionsId}
        role="listbox"
        aria-label={labels.countries}
        aria-activedescendant={activeId}
        tabIndex={-1}
        hidden={found.length === 0}
        // Sites with Lenis smooth scrolling: let this list scroll by itself.
        data-lenis-prevent=""
        className="tilfon-options"
        onMouseDown={(event) => {
          if (codeAt(event)) event.preventDefault(); // the search keeps the focus
        }}
        onPointerMove={(event) => {
          // Browsers also send this when the list scrolls under a still pointer.
          if (event.pointerType !== "mouse" || (!event.movementX && !event.movementY)) return;
          const code = codeAt(event);
          if (code) setActive(found.findIndex((entry) => entry.code === code));
        }}
        onClick={(event) => {
          const code = codeAt(event);
          if (code) pick(code);
        }}
      >
        {found.map((entry, index) => (
          <Option
            key={entry.code}
            id={optionId(entry.code)}
            country={entry}
            flag={flagSrc(phone.flagUrl, entry.code)}
            isActive={index === active}
            isSelected={entry.code === country}
            hasLineAbove={!isSearching && index === topCount && topCount > 0}
            className={classNames.option}
            flagClassName={classNames.flag}
          />
        ))}
      </div>
      <p role="status" className="tilfon-empty">
        {found.length === 0 && labels.empty}
      </p>
    </div>
  );
});

function codeAt(event: SyntheticEvent): CountryCode | undefined {
  const option = (event.target as Element).closest<HTMLElement>("[role=option]");
  return option?.dataset.code as CountryCode | undefined;
}

// Memoized: moving through the list redraws two rows, not all 245.
const Option = memo(function Option({
  id,
  country: { code, name, dial },
  flag,
  isActive,
  isSelected,
  hasLineAbove,
  className,
  flagClassName,
}: {
  id: string;
  country: Country;
  flag: string;
  isActive: boolean;
  isSelected: boolean;
  hasLineAbove: boolean;
  className?: string;
  flagClassName?: string;
}) {
  return (
    <>
      {hasLineAbove && <div aria-hidden="true" className="tilfon-line" />}
      <div
        id={id}
        role="option"
        aria-selected={isSelected}
        data-active={isActive || undefined}
        data-code={code}
        className={cx("tilfon-option", className)}
      >
        {/* loading comes before src: some browsers start on the image as soon as src is set. */}
        <img
          alt=""
          width={21}
          height={14}
          loading="lazy"
          decoding="async"
          src={flag}
          className={cx("tilfon-flag", flagClassName)}
        />
        <span className="tilfon-name">{name}</span>
        <span dir="ltr" className="tilfon-dial">
          {dial}
        </span>
        <CheckIcon />
      </div>
    </>
  );
});
