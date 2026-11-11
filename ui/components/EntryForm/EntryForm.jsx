import { useState } from 'react'
import styles from './styles.module.css'

export const EntryForm = ({ onAdd }) => {
  const [text, setText] = useState('')

  const onSubmit = async (event) => {
    event.preventDefault()

    const value = text.trim()
    if (!value) return

    await onAdd(value)
    setText('')
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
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
    </form>
  )
}
