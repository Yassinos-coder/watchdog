import { z } from 'zod';

/** `prefault` accepts a request sent without any body. */
export const useAddressSchema = z.strictObject({ force: z.boolean().optional() }).prefault({});

export type UseAddressDto = z.infer<typeof useAddressSchema>;
