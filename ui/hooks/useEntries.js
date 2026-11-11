import { useEffect, useState } from 'react'
import { request, subscribe } from '../workerClient.js'

export const useEntries = () => {
  const [entries, setEntries] = useState([])
  const [status, setStatus] = useState('loading') // ready, loading, error

  const load = async () => {
    try {
      const items = await request('list')
      const list = []

      for (const { key, value } of items) {
        try {
          list.push({ key, ...JSON.parse(value) })
        } catch (error) {
          console.error('Skipping broken entry', key, error)
        }
      }

      setEntries(list.sort((a, b) => b.createdAt - a.createdAt))
      setStatus('ready')
    } catch (error) {
      console.error(error)
      setStatus('error')
    }
  }

  const add = async (text, ttl) => {
    const expiresAt = ttl ? Date.now() + ttl : null

    await request('add', {
      key: crypto.randomUUID(),
      value: JSON.stringify({ text, createdAt: Date.now(), expiresAt })
    })
  }

  const remove = async (key) => {
    await request('remove', { key })
  }

  useEffect(() => {
    load()
    const unsubscribe = subscribe((message) => {
      if (message.type === 'update') {
        load()
      }
    })

    return unsubscribe
  }, [])

  useEffect(() => {
    const expiring = entries.filter((entry) => entry.expiresAt)
    if (expiring.length === 0) return

    const nearest = Math.min(...expiring.map((entry) => entry.expiresAt))

    const id = setTimeout(() => {
      const now = Date.now()

      for (const entry of expiring) {
        if (entry.expiresAt <= now) remove(entry.key).catch(console.error)
      }
    }, nearest - Date.now())

    return () => clearTimeout(id)
  }, [entries])

  return { entries, status, load, add, remove }
}
