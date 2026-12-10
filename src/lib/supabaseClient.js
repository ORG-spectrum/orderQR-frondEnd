import { createClient } from '@supabase/supabase-js'

// Solo para Auth y Storage. Los datos van por axiosClient.
export const supabase = createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY
)