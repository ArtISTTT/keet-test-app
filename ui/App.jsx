import { useEntries } from './hooks/useEntries.js'

export const App = () => {
  const { entries, status, load, add, remove } = useEntries()

  return (
    <div className='app'>
      <h1>Keet Test App</h1>
      <p>This is a test application for Keet.</p>
    </div>
  )
}
