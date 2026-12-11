import { Search } from "lucide-react";
import { useEffect, useRef } from "react";
import { useSubmit } from "react-router";

interface SearchInputProps {
  /** id of the filter form this input belongs to. */
  formId: string;
  value: string;
}

/** Header search box. It belongs to the filter form and submits it as you type (debounced). */
export function SearchInput({ formId, value }: SearchInputProps) {
  const submit = useSubmit();
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Keep the box in sync when filters are cleared via a link.
  useEffect(() => {
    if (inputRef.current && document.activeElement !== inputRef.current) inputRef.current.value = value;
  }, [value]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <label className="input input-sm w-full min-w-0 max-w-md">
      <Search className="size-4 opacity-60" />
      <input
        ref={inputRef}
        form={formId}
        type="search"
        name="q"
        defaultValue={value}
        placeholder="Search title or UPC…"
        aria-label="Search movies"
        onChange={(e) => {
          const form = e.currentTarget.form;
          clearTimeout(timer.current);
          timer.current = setTimeout(() => {
            if (form) submit(form, { replace: true, preventScrollReset: true });
          }, 250);
        }}
      />
    </label>
  );
}
