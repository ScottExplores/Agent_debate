import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database';

// Admin client for server-side operations
export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}
