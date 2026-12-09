// Validate the civil components before Date parsing can normalize February 30.
// Date-only values use UTC; datetime values must include an explicit offset.
export function parseUserDate(value: string): Date | null {
  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2}))?$/,
  )
  if (!match) return null
  const [year, month, day, hour = 0, minute = 0, second = 0] = match
    .slice(1)
    .map((value) => Number(value ?? 0))
  if (month < 1 || month > 12 || day < 1 || hour > 23 || minute > 59 || second > 59)
    return null
  const civil = new Date(0)
  civil.setUTCFullYear(year, month - 1, day)
  if (civil.getUTCMonth() !== month - 1 || civil.getUTCDate() !== day) return null
  const date = new Date(value)
  return Number.isFinite(date.getTime()) ? date : null
}
