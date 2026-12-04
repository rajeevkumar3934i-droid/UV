/**
 * Supabase & Environment Readiness Layer for UV COLLECTION
 *
 * Keeps all credentials strictly in Vite environment variables (`VITE_*`).
 * Never exposes service_role secrets to the browser.
 * Honestly reports whether live Supabase backend credentials are connected
 * vs. running in Frontend Preview Mode with local sample data.
 */

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawSupabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const rawWhatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined;

function isRealEnvValue(val: string | undefined): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (trimmed.includes('YOUR-PROJECT-ID') || trimmed.includes('YOUR-SUPABASE-ANON')) return false;
  return true;
}

export const backendStatus = {
  supabaseUrlConfigured: isRealEnvValue(rawSupabaseUrl),
  supabaseKeyConfigured: isRealEnvValue(rawSupabaseAnonKey),
  isSupabaseConnected: isRealEnvValue(rawSupabaseUrl) && isRealEnvValue(rawSupabaseAnonKey),
  defaultWhatsappFromEnv: rawWhatsappNumber?.trim() || '918288828984',
  modeLabel:
    isRealEnvValue(rawSupabaseUrl) && isRealEnvValue(rawSupabaseAnonKey)
      ? 'Supabase Environment Detected (Install @supabase/supabase-js to activate live sync)'
      : 'WhatsApp-First Store Mode (Orders & Bespoke Quotes routed directly to +91 82888 28984)',
};

export const SUPABASE_STORAGE_BUCKETS = {
  productImages: 'product-images',
  customReferences: 'custom-references',
} as const;
