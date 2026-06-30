import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://whkqlhqlvycoddyteqof.supabase.co";
const supabaseKey = "sb_publishable_IaH7_TjwGX4KSzqfWuRaDQ_qRZ-W9eA";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);