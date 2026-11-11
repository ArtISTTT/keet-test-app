import { useState } from 'react'
import styles from './styles.module.css'

export const EntryForm = ({ onAdd }) => {
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  const onSubmit = async (event) => {
    event.preventDefault()

    const value = text.trim()
    if (!value) return

    try {
      await onAdd(value)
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
        <button className={styles.button} type='submit'>
          Add
        </button>
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </form>
  )
}
