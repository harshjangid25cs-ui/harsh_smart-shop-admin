import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://eidbfaojsjbyqerzrigp.supabase.co";
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY || "sb_publishable_gw8UO9mxYpwbKyF4K9pCOQ_WNXuoh7q";

export const supabase = createClient(supabaseUrl, supabaseKey);
