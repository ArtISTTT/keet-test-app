import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { connect, request, subscribe } from './workerClient.js'

const WORKER = '/workers/main.js'
const REQUEST_TIMEOUT = 10000

const encoder = new TextEncoder()

describe('workerClient', () => {
  const startWorker = vi.fn()
  const onWorkerIPC = vi.fn()
  const writeWorkerIPC = vi.fn()
  const disconnect = vi.fn()
  const listener = vi.fn()

  // The worker speaks bytes over the pipe: encode a message and hand it to the
  // handler the client registered on the bridge.
  const deliver = (message) => {
    const [, handleMessage] = onWorkerIPC.mock.lastCall
    handleMessage(encoder.encode(message))
  }

  const sentRequest = () => {
    const [, message] = writeWorkerIPC.mock.lastCall
    return JSON.parse(message)
  }

  beforeEach(() => {
    startWorker.mockReset()
    onWorkerIPC.mockReset().mockReturnValue(disconnect)
    writeWorkerIPC.mockReset()
    listener.mockReset()
    vi.stubGlobal('window', { bridge: { startWorker, onWorkerIPC, writeWorkerIPC } })
    connect()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('connect', () => {
    it('Given the bridge, When connecting, Then the main worker is started', () => {
      expect(startWorker).toHaveBeenCalledWith(WORKER)
    })

    it('Given the bridge, When connecting, Then the bridge unsubscribe is returned', () => {
      expect(connect()).toBe(disconnect)
    })
  })

  describe('request', () => {
    it('Given a payload, When a request is sent, Then the worker receives its type and payload', async () => {
      const pendingAdd = request('add', { key: 'entry-1', value: 'hello' })
      const { id } = sentRequest()

      deliver(JSON.stringify({ id, ok: true }))
      await pendingAdd

      expect(writeWorkerIPC).toHaveBeenLastCalledWith(
        WORKER,
        JSON.stringify({ id, type: 'add', payload: { key: 'entry-1', value: 'hello' } })
      )
    })

    it('Given a pending request, When the worker answers ok, Then it resolves with the result', async () => {
      const pendingList = request('list')
      const { id } = sentRequest()

      deliver(JSON.stringify({ id, ok: true, result: [{ key: 'entry-1', value: 'hello' }] }))

      await expect(pendingList).resolves.toEqual([{ key: 'entry-1', value: 'hello' }])
    })

    it('Given a pending request, When the worker answers with an error, Then it rejects with that error', async () => {
      const pendingAdd = request('add', { key: 'entry-1' })
      const { id } = sentRequest()

      deliver(JSON.stringify({ id, ok: false, error: 'Storage is closed' }))

      await expect(pendingAdd).rejects.toThrow(new Error('Storage is closed'))
    })

    it('Given two pending requests, When answers arrive in reverse order, Then each resolves with its own result', async () => {
      const first = request('list')
      const firstId = sentRequest().id
      const second = request('list')
      const secondId = sentRequest().id

      deliver(JSON.stringify({ id: secondId, ok: true, result: 'second' }))
      deliver(JSON.stringify({ id: firstId, ok: true, result: 'first' }))

      await expect(Promise.all([first, second])).resolves.toEqual(['first', 'second'])
    })

    it('Given an answered request, When the same answer arrives again, Then subscribers are not notified', async () => {
      const unsubscribe = subscribe(listener)
      const pendingList = request('list')
      const { id } = sentRequest()

      deliver(JSON.stringify({ id, ok: true, result: [] }))
      deliver(JSON.stringify({ id, ok: true, result: [] }))
      await pendingList
      unsubscribe()

      expect(listener).not.toHaveBeenCalled()
    })

    describe('timeout', () => {
      beforeEach(() => {
        vi.useFakeTimers()
      })

      afterEach(() => {
        vi.useRealTimers()
      })

      it('Given a silent worker, When the timeout passes, Then the request rejects', async () => {
        const rejection = expect(request('list')).rejects.toThrow(
          new Error('Request "list" timed out')
        )

        await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT)

        await rejection
      })

      it('Given an answered request, When the timeout passes, Then the result stays resolved', async () => {
        const pendingList = request('list')
        const { id } = sentRequest()

        deliver(JSON.stringify({ id, ok: true, result: [] }))
        await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT)

        await expect(pendingList).resolves.toEqual([])
      })
    })
  })

  describe('subscribe', () => {
    it('Given a subscriber, When the worker emits an event, Then the subscriber receives it', () => {
      const unsubscribe = subscribe(listener)

      deliver(JSON.stringify({ type: 'update' }))
      unsubscribe()

      expect(listener).toHaveBeenCalledWith({ type: 'update' })
    })

    it('Given a subscriber, When the template sends a plain-text updater message, Then it is ignored', () => {
      const unsubscribe = subscribe(listener)

      deliver('updating')
      unsubscribe()

      expect(listener).not.toHaveBeenCalled()
    })

    it('Given an unsubscribed listener, When the worker emits an event, Then it is not notified', () => {
      const unsubscribe = subscribe(listener)

      unsubscribe()
      deliver(JSON.stringify({ type: 'update' }))

      expect(listener).not.toHaveBeenCalled()
    })
  })
})
