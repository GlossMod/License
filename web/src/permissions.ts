// Also used while generating the catalog, before it can be imported by data.ts.
export const rights = ['R', 'M', 'P', 'H', 'AI', 'AN', 'C', 'F'] as const
export type Right = (typeof rights)[number]
export type Permissions = Record<Right, boolean>

export function emptyPermissions(): Permissions {
  return { R: false, M: false, P: false, H: false, AI: false, AN: false, C: false, F: false }
}

// Remove impossible combinations; never infer permission to distribute or charge.
export function normalize(p: Permissions): Permissions {
  const distribution = p.R || p.P
  return { ...p, H: p.H && distribution, F: p.F && p.C && distribution }
}
