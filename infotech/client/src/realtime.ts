import { createRealtimeClient } from '@neon/realtime/client';

const url = (import.meta.env.VITE_NEON_REALTIME_URL as string | undefined)?.trim();

/**
 * One Realtime client for the whole app; every live query shares its connection.
 * The URL is public, the Realtime secret never leaves the server.
 */
export const realtimeClient = url ? createRealtimeClient({ url }) : null;
