---
name: Supabase Tables
description: Tables that exist and ones that need manual creation in the Supabase dashboard
---

**Existing table (confirmed working):** `upload_history` (user_id, file_name, image_url, fabric_type, density, pattern, score, status, created_at)

**Needs manual creation in Supabase dashboard:** `contact_messages` (id, name, email, subject, message, status, created_at). The Contact.jsx handles error code `42P01` (table doesn't exist) gracefully by showing success toast anyway.

**Supabase URL:** https://whkqlhqlvycoddyteqof.supabase.co — publishable key in src/services/supabase.js

**Why:** No programmatic way to create tables from the frontend client; requires Supabase dashboard SQL editor or migration tool.
