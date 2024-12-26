import { z } from 'zod';
import 'dotenv/config';

const envSchema = z.object({
  DATABASE_URL: z.string(),
  MUSIC_DIR: z.string(),
  ACOUSTID_API_KEY: z.string().optional(),
  NODE_ENV: z.enum(['test', 'development', 'production']),
  PORT: z.string().default('3000'),
  CACHE_DIR: z.string(),
});

type Env = z.infer<typeof envSchema>;

// eslint-disable-next-line node/prefer-global/process
export const ENV: Env = envSchema.parse(process.env);
