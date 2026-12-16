import { z } from 'zod';

/** Trimmed and lowercased before the check; permissive enough for every address already stored. */
export const emailSchema = z.string().trim().toLowerCase().pipe(z.email({ pattern: z.regexes.rfc5322Email }));

/** A name or label that cannot be blank. */
export const requiredText = (max: number) => z.string().trim().min(1).max(max);

/** Query strings arrive as text, so page numbers are coerced. */
export const paginationShape = {
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
};

/** A non-repeating selection from a fixed set of ids. */
export const uniqueSelection = <const T extends readonly string[]>(allowed: T) =>
  z
    .array(z.enum(allowed))
    .max(allowed.length)
    .refine((items) => new Set(items).size === items.length, 'must not contain duplicates');
