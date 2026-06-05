import { useEffect, useRef, useState } from "react";
import { DayPicker, type Matcher } from "react-day-picker";
import * as rdpLocale from "react-day-picker/locale";
import { useTaal } from "../i18n/LanguageContext";
import { LOCALES, Taal } from "../i18n/translations";

// react-day-picker/locale her-exporteert date-fns-locales; onder CRA's
// moduleresolutie worden de namen niet getypt, dus via de namespace ophalen.
const rdp = rdpLocale as Record<string, any>;
const KALENDER_LOCALES: Record<Taal, any> = {
  nl: rdp.nl,
  en: rdp.enIE ?? rdp.enGB ?? rdp.enUS,
  it: rdp.it,
  de: rdp.de,
};

const classNames = {
  months: "flex flex-col",
  month: "w-full",
  month_caption: "relative flex items-center justify-center h-9 mb-2",
  caption_label: "text-sm font-medium text-ink capitalize",
  nav: "absolute inset-x-0 top-0 flex items-center justify-between h-9",
  button_previous:
    "inline-flex items-center justify-center w-[30px] h-[30px] rounded-lg border border-border bg-white text-ink hover:bg-surface-muted disabled:opacity-40 disabled:pointer-events-none",
  button_next:
    "inline-flex items-center justify-center w-[30px] h-[30px] rounded-lg border border-border bg-white text-ink hover:bg-surface-muted disabled:opacity-40 disabled:pointer-events-none",
  chevron: "w-4 h-4 fill-current text-ink-muted",
  month_grid: "w-full border-collapse",
  weekdays: "flex",
  weekday: "w-9 h-8 flex items-center justify-center text-[11px] font-normal text-ink-subtle",
  week: "flex w-full mt-0.5",
  day: "w-9 h-9 p-0 text-sm",
  day_button:
    "w-9 h-9 flex items-center justify-center rounded-lg text-ink hover:bg-surface-muted transition-colors cursor-pointer",
  today: "[&>button]:font-medium [&>button]:text-primary-600",
  selected:
    "[&>button]:!bg-primary-600 [&>button]:!text-white [&>button]:hover:!bg-primary-700",
  outside: "[&>button]:text-ink-subtle/40",
  disabled: "[&>button]:opacity-40 [&>button]:pointer-events-none",
  hidden: "invisible",
};

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-ink-muted shrink-0" aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 9h18M8 3v3M16 3v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

type DateFieldProps = {
  label?: string;
  value?: Date;
  onChange?: (date?: Date) => void;
  placeholder?: string;
  disabled?: Matcher | Matcher[];
  fout?: boolean;
};

export default function DateField({
  label,
  value,
  onChange,
  placeholder,
  disabled,
  fout = false,
}: DateFieldProps) {
  const { t, taal } = useTaal();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Date | undefined>(value);
  const ref = useRef<HTMLDivElement>(null);

  const placeholderTekst = placeholder ?? t("datum.kies");

  // Datum tonen in de taal van de UI.
  const toonDatum = (d: Date) =>
    new Intl.DateTimeFormat(LOCALES[taal], {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);

  // Houd de interne selectie in sync met de waarde van buitenaf.
  useEffect(() => {
    setSelected(value);
  }, [value]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  function handleSelect(date?: Date) {
    setSelected(date);
    onChange?.(date);
    setOpen(false);
  }

  return (
    <div className="relative w-full max-w-[300px] font-sans" ref={ref}>
      {label && (
        <label className="block text-[13px] text-ink mb-1.5">{label}</label>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`flex h-[38px] w-full items-center justify-between rounded-[10px] border bg-white px-3 text-left transition-colors hover:bg-surface-muted focus:outline-none focus:ring-2 focus:ring-primary-600/30 ${
          fout ? "border-error" : "border-border"
        }`}
      >
        <span className={selected ? "text-[14px] text-ink" : "text-[14px] text-ink-subtle"}>
          {selected ? toonDatum(selected) : placeholderTekst}
        </span>
        <CalendarIcon />
      </button>

      {open && (
        <div
          role="dialog"
          className="absolute z-50 mt-2 rounded-xl border border-border bg-white p-3.5 shadow-[0_8px_28px_rgba(0,0,0,0.08)]"
        >
          <DayPicker
            mode="single"
            locale={KALENDER_LOCALES[taal] ?? KALENDER_LOCALES.nl}
            weekStartsOn={1}
            selected={selected}
            onSelect={handleSelect}
            disabled={disabled}
            classNames={classNames}
          />
        </div>
      )}
    </div>
  );
}
