export function useRuntimeConfig() {
  return {
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  }
}

export function createError(err: { statusCode?: number; statusMessage?: string; fatal?: boolean }) {
  const error = new Error(err.statusMessage || 'Error') as Error & {
    statusCode?: number
    fatal?: boolean
  }
  error.statusCode = err.statusCode
  error.fatal = err.fatal
  return error
}
