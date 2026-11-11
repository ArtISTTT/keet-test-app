export const useExpiry = (entry, now) => {
  const { createdAt, expiresAt } = entry

  if (!expiresAt) return { expires: false }

  const left = Math.max(0, expiresAt - now)

  return {
    expires: true,
    left,
    urgent: left <= 10000,
    percent: (left / (expiresAt - createdAt)) * 100
  }
}
