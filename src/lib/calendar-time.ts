export function wallToDate(wall: Date, zone: string): Date | null {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    })
    const wallAt = (instant: number) => {
      const parts = Object.fromEntries(
        formatter.formatToParts(instant).map((p) => [p.type, p.value]),
      )
      return Date.UTC(
        +parts.year,
        +parts.month - 1,
        +parts.day,
        +parts.hour,
        +parts.minute,
        +parts.second,
      )
    }
    const target = wall.getTime()
    const offsets = new Set(
      [-36, 0, 36].map((hours) => {
        const sample = target + hours * 3_600_000
        return wallAt(sample) - sample
      }),
    )
    const candidates = [...offsets]
      .map((offset) => target - offset)
      .filter((value) => wallAt(value) === target)
    return candidates.length ? new Date(Math.min(...candidates)) : null
  } catch {
    return null
  }
}

export function wallInTimeZone(instant: Date, zone: string): Date {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })
  const parts = Object.fromEntries(
    formatter.formatToParts(instant).map((part) => [part.type, part.value]),
  )
  return new Date(
    Date.UTC(
      +parts.year,
      +parts.month - 1,
      +parts.day,
      +parts.hour,
      +parts.minute,
      +parts.second,
    ),
  )
}
