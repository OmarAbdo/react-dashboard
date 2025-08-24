import { z } from 'zod';

/**
 * Zod schema for the User entity.
 * This schema is used to validate user data throughout the application.
 */
export const userSchema = z.object({
  id: z.coerce.number(),
  email: z.string().email(),
  role: z.enum(['admin', 'user']),
});

/**
 * A Zod schema for an array of users.
 */
export const usersSchema = z.array(userSchema);

// Infer the TypeScript type from the schema
export type User = z.infer<typeof userSchema>;
