import { expect, it } from 'vitest'
import { parseUserDate } from './user-date'
it.each([
  '2027-02-30',
  '2027-02-29T09:00:00Z',
  '2027-13-01',
  '2027-04-01T24:00:00Z',
  '2027-04-01T12:60:00Z',
  '2027-04-01T12:00:00',
  'garbage',
])('rejects impossible or ambiguous date %s', (value) =>
  expect(parseUserDate(value)).toBe(null),
)
it.each(['2028-02-29', '2027-04-01T09:00:00Z', '2027-04-01T09:00:00.123-04:00'])(
  'preserves valid civil date/offset %s',
  (value) =>
    expect(parseUserDate(value)?.toISOString()).toBe(new Date(value).toISOString()),
)
