/** Whole years between `birthDate` and `now`, compared on UTC calendar dates. */
export function ageOn(birthDate: Date, now = new Date()): number {
  const years = now.getUTCFullYear() - birthDate.getUTCFullYear()
  const month = now.getUTCMonth() - birthDate.getUTCMonth()
  const beforeBirthday = month < 0 || (month === 0 && now.getUTCDate() < birthDate.getUTCDate())
  return beforeBirthday ? years - 1 : years
}
