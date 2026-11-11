import { useEffect } from 'react'
import { connect, request } from './workerClient.js'

export const App = () => {
  useEffect(() => {
    const disconnect = connect()
    request('list').then(console.log)
    return disconnect
  }, [])

  return (
    <div className='app'>
      <h1>Keet Test App</h1>
      <p>This is a test application for Keet.</p>
    </div>
  )
}
