export const timeAgo = (timestamp, now = Date.now()) => {
  const minutes = Math.floor((now - timestamp) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} h ago`

  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} d ago`

  return new Date(timestamp).toLocaleDateString()
}

export const timeLeft = (ms) => {
  const seconds = Math.ceil(ms / 1000)
  if (seconds < 60) return `${seconds}s`

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min`

  return `${Math.floor(minutes / 60)} h`
}
