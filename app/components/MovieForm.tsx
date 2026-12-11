import { useState, type ReactNode } from "react";
import { Form, useNavigation } from "react-router";
import { FORMATS } from "~/lib/format";
import type { FieldErrors } from "~/lib/movieForm";
import type { TmdbMovie } from "~/lib/tmdb.server";

/** Form values as strings, the way inputs hold them. */
export interface MovieFormValues {
  title: string;
  sortTitle: string;
  year: string;
  summary: string;
  genres: string;
  format: string;
  ripped: boolean;
  valuation: string;
  purchasedMonth: string;
  upc: string;
  tmdbId: string;
  posterPath: string;
}

export const EMPTY_MOVIE: MovieFormValues = {
  title: "",
  sortTitle: "",
  year: "",
  summary: "",
  genres: "",
  format: "Blu-ray",
  ripped: false,
  valuation: "",
  purchasedMonth: "",
  upc: "",
  tmdbId: "",
  posterPath: "",
};

/** Overlay TMDB details on the form, keeping the collection fields (format, value, UPC…). */
export function applyTmdb(values: MovieFormValues, movie: TmdbMovie): MovieFormValues {
  return {
    ...values,
    title: movie.title,
    sortTitle: "",
    year: movie.year ? String(movie.year) : values.year,
    summary: movie.overview || values.summary,
    genres: movie.genres.length ? movie.genres.join(", ") : values.genres,
    tmdbId: String(movie.id),
    posterPath: movie.posterPath ?? "",
  };
}

interface MovieFormProps {
  defaults: MovieFormValues;
  errors?: FieldErrors;
  genreSuggestions: string[];
  poster: ReactNode;
  submitLabel: string;
  /** Extra buttons rendered next to submit (e.g. delete). */
  actions?: ReactNode;
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="label text-error">{message}</p> : null;
}

export function MovieForm({ defaults, errors = {}, genreSuggestions, poster, submitLabel, actions }: MovieFormProps) {
  const navigation = useNavigation();
  const saving = navigation.state === "submitting" && navigation.formData?.get("intent") === "save";
  const [genres, setGenres] = useState(defaults.genres);

  const selected = new Set(genres.split(",").map((g) => g.trim().toLowerCase()).filter(Boolean));
  const suggestions = genreSuggestions.filter((g) => !selected.has(g.toLowerCase()));

  function addGenre(name: string) {
    const current = genres.split(",").map((g) => g.trim()).filter(Boolean);
    setGenres([...current, name].join(", "));
  }

  const inputClass = (name: string, base = "input") => `${base} w-full ${errors[name] ? `${base}-error` : ""}`;

  return (
    <Form method="post" className="grid gap-8 md:grid-cols-[240px_1fr]" noValidate>
      <input type="hidden" name="tmdbId" value={defaults.tmdbId} />
      <input type="hidden" name="posterPath" value={defaults.posterPath} />
      <div>{poster}</div>

      <div className="space-y-1">
        <div className="grid gap-x-4 sm:grid-cols-[1fr_120px]">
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
                  + {g}
                </button>
              ))}
            </div>
          )}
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
          <label className="label cursor-pointer gap-3 py-2 text-base text-base-content">
            <input type="checkbox" name="ripped" defaultChecked={defaults.ripped} className="toggle toggle-success" />
            Ripped to server
          </label>
        </fieldset>

        {errors.form && <div className="alert alert-error">{errors.form}</div>}

        <div className="flex flex-wrap gap-2 pt-2">
          <button type="submit" name="intent" value="save" className="btn btn-primary" disabled={saving}>
            {saving && <span className="loading loading-spinner loading-sm" />}
            {submitLabel}
          </button>
          {actions}
        </div>
      </div>
    </Form>
  );
}
