import { z } from "zod";
import { FORMATS, parseMoneyToCents, parseMonth } from "./format";
import { toSortTitle } from "./sortTitle";

const maxYear = new Date().getFullYear() + 2;

const movieSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(300),
  sortTitle: z.string().trim().max(300),
  year: z.coerce
    .number({ message: "Year must be a number" })
    .int("Year must be a whole number")
    .min(1888, "Year looks too early")
    .max(maxYear, "Year is in the future"),
  summary: z.string().trim().min(1, "Summary is required").max(5000),
  genres: z
    .string()
    .transform((value) => {
      // Split on commas and drop case-insensitive duplicates, keeping the first spelling.
      const seen = new Map<string, string>();
      for (const raw of value.split(",")) {
        const name = raw.trim().replace(/\s+/g, " ").slice(0, 50);
        if (name && !seen.has(name.toLowerCase())) seen.set(name.toLowerCase(), name);
      }
      return [...seen.values()];
    })
    .refine((genres) => genres.length > 0, "Add at least one genre"),
  format: z.enum(FORMATS, { message: "Pick a format" }),
  ripped: z.literal("on").optional().transform((v) => v === "on"),
  valuation: z.string().transform((value, ctx) => {
    const cents = parseMoneyToCents(value);
    if (cents === null) {
      ctx.addIssue({ code: "custom", message: "Enter a dollar amount, e.g. 12.99" });
      return z.NEVER;
    }
    return cents;
  }),
  purchasedMonth: z.string().transform((value, ctx) => {
    const month = parseMonth(value);
    if (month === null) {
      ctx.addIssue({ code: "custom", message: "Use MM/YY" });
      return z.NEVER;
    }
    return month || null;
  }),
  upc: z
    .string()
    .trim()
    .regex(/^(\d{6,14})?$/, "UPC should be 6–14 digits")
    .transform((v) => v || null),
  tmdbId: z
    .string()
    .regex(/^\d*$/)
    .transform((v) => (v ? Number(v) : null)),
  posterPath: z
    .string()
    .regex(/^(\/[\w-]+\.(jpg|jpeg|png|webp))?$/i)
    .transform((v) => v || null),
});

export type MovieInput = {
  title: string;
  sortTitle: string;
  year: number;
  summary: string;
  genres: string[];
  format: string;
  ripped: boolean;
  valuationCents: number;
  purchasedMonth: string | null;
  upc: string | null;
  tmdbId: number | null;
  /** TMDB poster path (e.g. "/abc.jpg") to download when saving. */
  tmdbPosterPath: string | null;
};

export type FieldErrors = Partial<Record<string, string>>;

const field = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

/** Validate submitted movie form data. */
export function parseMovieForm(form: FormData): { input: MovieInput } | { errors: FieldErrors } {
  const result = movieSchema.safeParse({
    title: field(form, "title"),
    sortTitle: field(form, "sortTitle"),
    year: field(form, "year"),
    summary: field(form, "summary"),
    genres: field(form, "genres"),
    format: field(form, "format"),
    ripped: form.get("ripped") ?? undefined,
    valuation: field(form, "valuation"),
    purchasedMonth: field(form, "purchasedMonth"),
    upc: field(form, "upc"),
    tmdbId: field(form, "tmdbId"),
    posterPath: field(form, "posterPath"),
  });

  if (!result.success) {
    const errors: FieldErrors = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? "form");
      errors[key] ??= issue.message;
    }
    return { errors };
  }

  const { valuation, posterPath, ...data } = result.data;
  return {
    input: {
      ...data,
      sortTitle: data.sortTitle || toSortTitle(data.title),
      valuationCents: valuation,
      tmdbPosterPath: posterPath,
    },
  };
}
