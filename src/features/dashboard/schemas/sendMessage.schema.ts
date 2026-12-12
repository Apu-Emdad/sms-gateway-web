import { z } from 'zod';

/** same rules as the API, so most mistakes show before sending. */
export const sendMessageSchema = z.object({
  to: z
    .string()
    .regex(/^\+[1-9]\d{7,14}$/, 'Must be E.164, e.g. +8801711000001'),
  from: z.string().regex(/^[A-Za-z0-9]{1,11}$/, '1 to 11 letters or digits'),
  text: z
    .string()
    .min(1, 'Text is required')
    .max(1600, 'At most 1,600 characters'),
  client_ref: z.string().max(64, 'At most 64 characters'),
});

export type SendMessageValues = z.infer<typeof sendMessageSchema>;
