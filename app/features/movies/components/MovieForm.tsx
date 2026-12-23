import { useState, type ReactNode } from "react";
import { Form, useNavigation } from "react-router";
import { FieldError } from "~/components/FieldError";
import { AGE_RATINGS, FORMATS } from "~/lib/format";
import type { FieldErrors, MovieFormValues } from "../types";
import { Plus } from "lucide-react";

type FieldKind = "input" | "select" | "textarea";

// Written out in full so Tailwind sees and generates these DaisyUI classes.
const ERROR_CLASS: Record<FieldKind, string> = {
  input: "input-error",
  select: "select-error",
  textarea: "textarea-error",
};

interface MovieFormProps {
  defaults: MovieFormValues;
  errors?: FieldErrors;
  genreSuggestions: string[];
  poster: ReactNode;
  submitLabel: string;
  /** Show a second submit button (intent "save-another") for adding movies one after another. */
  allowAddAnother?: boolean;
  /** Extra buttons rendered next to submit (e.g. delete). */
  actions?: ReactNode;
  id?: string;
}

export function MovieForm({ defaults, errors = {}, genreSuggestions, poster, submitLabel, allowAddAnother = false, actions, id }: MovieFormProps) {
  const navigation = useNavigation();
  const pendingIntent = navigation.state === "submitting" ? navigation.formData?.get("intent") : null;
  const saving = pendingIntent === "save";
  const savingAnother = pendingIntent === "save-another";
  const [genres, setGenres] = useState(defaults.genres);

  const selected = new Set(genres.split(",").map((g) => g.trim().toLowerCase()).filter(Boolean));
  const suggestions = genreSuggestions.filter((g) => !selected.has(g.toLowerCase()));

  function addGenre(name: string) {
    const current = genres.split(",").map((g) => g.trim()).filter(Boolean);
    setGenres([...current, name].join(", "));
  }

  const inputClass = (name: string, base: FieldKind = "input") =>
    `${base} w-full ${errors[name] ? ERROR_CLASS[base] : ""}`;

  return (
    <Form id={id} method="post" className="grid gap-8 md:grid-cols-[240px_1fr]" noValidate>
      <input type="hidden" name="tmdbId" value={defaults.tmdbId} />
      <input type="hidden" name="posterPath" value={defaults.posterPath} />
      <div>{poster}</div>

      <div className="space-y-1">
        <div className="grid gap-x-4 sm:grid-cols-[1fr_9rem]">
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Title *</legend>
            <input name="title" defaultValue={defaults.title} className={inputClass("title")} required autoFocus={!defaults.title} />
            <FieldError message={errors.title} />
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Year *</legend>
            <input name="year" type="number" inputMode="numeric" defaultValue={defaults.year} className={inputClass("year")} required />
            <FieldError message={errors.year} />
          </fieldset>
        </div>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Sort title</legend>
          <input name="sortTitle" defaultValue={defaults.sortTitle} className={inputClass("sortTitle")} placeholder="Leave blank to use “Movie Name, The”" />
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Summary *</legend>
          <textarea name="summary" defaultValue={defaults.summary} rows={4} className={inputClass("summary", "textarea")} required />
          <FieldError message={errors.summary} />
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Genres *</legend>
          <input
            name="genres"
            value={genres}
            onChange={(e) => setGenres(e.target.value)}
            className={inputClass("genres")}
            placeholder="Action, Drama"
          />
          <FieldError message={errors.genres} />
          {suggestions.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {suggestions.map((g) => (
                <button key={g} type="button" className="badge badge-outline badge-sm cursor-pointer hover:badge-primary" onClick={() => addGenre(g)}>
                  <Plus className="size-3" /> {g}
                </button>
              ))}
            </div>
          )}
        </fieldset>

        <div className="grid gap-x-4 sm:grid-cols-[1fr_9rem]">
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Director</legend>
            <input name="directors" defaultValue={defaults.directors} className={inputClass("directors")} placeholder="Separate several with commas" />
            <FieldError message={errors.directors} />
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Age rating</legend>
            <select name="ageRating" defaultValue={defaults.ageRating} className={inputClass("ageRating", "select")}>
              <option value="">Not set</option>
              {AGE_RATINGS.map((rating) => (
                <option key={rating}>{rating}</option>
              ))}
            </select>
            <FieldError message={errors.ageRating} />
          </fieldset>
        </div>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Cast</legend>
          <textarea name="cast" defaultValue={defaults.cast} rows={2} className={inputClass("cast", "textarea")} placeholder="Lead actors, separated by commas" />
          <FieldError message={errors.cast} />
        </fieldset>

        <div className="grid gap-x-4 sm:grid-cols-2">
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Physical format *</legend>
            <select name="format" defaultValue={defaults.format} className={inputClass("format", "select")}>
              {FORMATS.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
            <FieldError message={errors.format} />
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Valuation (USD) *</legend>
            <label className={inputClass("valuation")}>
              <span className="opacity-60">$</span>
              <input name="valuation" inputMode="decimal" defaultValue={defaults.valuation} placeholder="0.00" />
            </label>
            <FieldError message={errors.valuation} />
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">Date purchased (MM/YY)</legend>
            <input name="purchasedMonth" defaultValue={defaults.purchasedMonth} className={inputClass("purchasedMonth")} placeholder="MM/YY" inputMode="numeric" />
            <FieldError message={errors.purchasedMonth} />
          </fieldset>
          <fieldset className="fieldset">
            <legend className="fieldset-legend">UPC</legend>
            <input name="upc" defaultValue={defaults.upc} className={inputClass("upc")} inputMode="numeric" placeholder="Barcode number" />
            <FieldError message={errors.upc} />
          </fieldset>
        </div>

        <fieldset className="fieldset">
          {/* Not a <label>: only the toggle itself should respond to clicks. */}
          <div className="flex items-center gap-3 py-2 text-base">
            <input type="checkbox" name="ripped" defaultChecked={defaults.ripped} className="toggle toggle-success" aria-labelledby="ripped-label" />
            <span id="ripped-label">Digitized</span>
          </div>
        </fieldset>

        {errors.form && <div className="alert alert-error">{errors.form}</div>}

        <div className="flex flex-wrap gap-2 pt-2">
          <button type="submit" name="intent" value="save" className="btn btn-primary" disabled={saving || savingAnother}>
            {saving && <span className="loading loading-spinner loading-sm" />}
            {submitLabel}
          </button>
          {allowAddAnother && (
            <button type="submit" name="intent" value="save-another" className="btn btn-primary btn-soft" disabled={saving || savingAnother}>
              {savingAnother && <span className="loading loading-spinner loading-sm" />}
              Save and add another
            </button>
          )}
          {actions}
        </div>
      </div>
    </Form>
  );
}
