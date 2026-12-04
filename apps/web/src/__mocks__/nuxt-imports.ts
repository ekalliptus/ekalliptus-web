export function useRuntimeConfig() {
  return {
    erpApiBaseUrl: process.env.ERP_API_BASE_URL || 'https://erp-api.ekalliptus.com',
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    public: {
      siteUrl: 'https://ekalliptus.com',
      erpApiBaseUrl: process.env.ERP_API_BASE_URL || 'https://erp-api.ekalliptus.com',
      googleSiteVerification: '',
      bingSiteVerification: '',
    },
  }
}

export function useHead(_input: unknown) {}

export function createError(err: { statusCode?: number; statusMessage?: string; fatal?: boolean }) {
  const error = new Error(err.statusMessage || 'Error') as Error & { statusCode?: number; fatal?: boolean }
  error.statusCode = err.statusCode
  error.fatal = err.fatal
  return error
}
