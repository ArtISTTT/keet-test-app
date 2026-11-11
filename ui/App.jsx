import { useState } from 'react'
import { useEntries } from './hooks/useEntries.js'

export const App = () => {
  const { entries, status, add, remove } = useEntries()
  const [text, setText] = useState('')

  const onSubmit = async (event) => {
    event.preventDefault()

    const value = text.trim()
    if (!value) return

    await add(value)
    setText('')
  }

  const renderContent = () => {
    if (status === 'loading') return <p>Loading</p>
    if (status === 'error') return <p>Failed to load</p>
    if (entries.length === 0) return <p>Nothing here yet</p>

    return (
      <ul>
        {entries.map((entry) => (
          <li key={entry.key}>
            {entry.text} <button onClick={() => remove(entry.key)}>Remove</button>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className='app'>
      <form onSubmit={onSubmit}>
        <input value={text} onChange={(event) => setText(event.target.value)} />
        <button type='submit'>Add</button>
      </form>
      {renderContent()}
    </div>
  )
}
