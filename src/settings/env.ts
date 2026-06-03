import { z } from "zod";

const envSchema = z.object({
    BOT_TOKEN: z.string({ description: "Discord Bot Token is required" }).min(1),
    WEBHOOK_LOGS_URL: z.string().url().optional(),
    MONGO_URI: z.string({ description: "MongoDb URI is required" }).min(1),
    PORT: z.number({ coerce: true }).optional(),
    SERVER_PORT: z.number({ coerce: true }).optional(),
    RAILWAY_PUBLIC_DOMAIN: z.string().optional(),
    SERVER_BASE_URL: z.string().url().optional(),
    AUTH_SITE_URL: z.string().url().optional(),
    CLIENT_ID: z.string(),
    CLIENT_SECRET: z.string(),
    // Env vars...
});

type EnvSchema = z.infer<typeof envSchema>;

export { envSchema, type EnvSchema };
