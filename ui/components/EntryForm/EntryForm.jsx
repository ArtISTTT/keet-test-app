import { useState } from 'react'
import styles from './styles.module.css'

const TTL_OPTIONS = [
  { label: '1 minute', ms: 60 * 1000 },
  { label: '1 hour', ms: 60 * 60 * 1000 },
  { label: '1 day', ms: 24 * 60 * 60 * 1000 },
  { label: 'Forever', ms: null }
]

export const EntryForm = ({ onAdd }) => {
  const [text, setText] = useState('')
  const [ttl, setTtl] = useState(TTL_OPTIONS[1].ms)
  const [error, setError] = useState('')

  const onSubmit = async (event) => {
    event.preventDefault()

    const value = text.trim()
    if (!value) return

    try {
      await onAdd(value, ttl)
      setText('')
      setError('')
    } catch (error) {
      console.error(error)
      setError('Failed to add entry')
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className={styles.row}>
        <input
          className={styles.input}
          value={text}
          placeholder='New entry'
          aria-label='New entry'
          onChange={(event) => setText(event.target.value)}
        />
        <select
          className={styles.select}
          value={ttl ?? ''}
          aria-label='Keep for'
          onChange={(event) => setTtl(Number(event.target.value) || null)}
        >
          {TTL_OPTIONS.map((option) => (
            <option key={option.label} value={option.ms ?? ''}>
              {option.label}
            </option>
          ))}
        </select>
        <button className={styles.button} type='submit'>
          Add
        </button>
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </form>
  )
}
