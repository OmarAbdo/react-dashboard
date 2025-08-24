import { z } from 'zod';

/**
 * Zod schema for the Product entity.
 * This schema is used to validate product data.
 */
export const productSchema = z.object({
  id: z.coerce.number(),
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  price: z.number().positive('Price must be a positive number'),
});

/**
 * A Zod schema for an array of products.
 */
export const productsSchema = z.array(productSchema);

// Infer the TypeScript type from the schema
export type Product = z.infer<typeof productSchema>;
