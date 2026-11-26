import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react-hooks'
import { usePauseOnAudioRouteChange } from './usePauseOnAudioRouteChange'

const outputDevice = (deviceId) => ({ kind: 'audiooutput', deviceId })
const inputDevice = (deviceId) => ({ kind: 'audioinput', deviceId })

describe('usePauseOnAudioRouteChange', () => {
  let mediaDevices
  let originalDescriptor

  const makeMediaDevices = (devices) => {
    const listeners = {}
    const api = {
      devices,
      addEventListener: vi.fn((type, handler) => {
        listeners[type] = handler
      }),
      removeEventListener: vi.fn((type) => {
        delete listeners[type]
      }),
      emit: (type) => listeners[type]?.(),
    }
    api.enumerateDevices = vi
      .fn()
      .mockImplementation(() => Promise.resolve(api.devices))
    return api
  }

  const flush = () => act(async () => {})

  beforeEach(() => {
    originalDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      'mediaDevices',
    )
    mediaDevices = makeMediaDevices([
      outputDevice('airpods'),
      outputDevice('speakers'),
    ])
    Object.defineProperty(navigator, 'mediaDevices', {
      value: mediaDevices,
      configurable: true,
      writable: true,
    })
  })

  afterEach(() => {
    if (originalDescriptor) {
      Object.defineProperty(navigator, 'mediaDevices', originalDescriptor)
    } else {
      delete navigator.mediaDevices
    }
  })

  it('pauses when an output device disappears', async () => {
    const audioInstance = { paused: false, pause: vi.fn() }
    renderHook(() => usePauseOnAudioRouteChange(audioInstance, true))
    await flush()

    mediaDevices.devices = [outputDevice('speakers')]
    await act(async () => {
      mediaDevices.emit('devicechange')
    })

    expect(audioInstance.pause).toHaveBeenCalledTimes(1)
  })

  it('does not pause when an output device is added', async () => {
    const audioInstance = { paused: false, pause: vi.fn() }
    renderHook(() => usePauseOnAudioRouteChange(audioInstance, true))
    await flush()

    mediaDevices.devices = [
      outputDevice('airpods'),
      outputDevice('speakers'),
      outputDevice('headphones'),
    ]
    await act(async () => {
      mediaDevices.emit('devicechange')
    })

    expect(audioInstance.pause).not.toHaveBeenCalled()
  })

  it('does not pause when only input devices change', async () => {
    const audioInstance = { paused: false, pause: vi.fn() }
    renderHook(() => usePauseOnAudioRouteChange(audioInstance, true))
    await flush()

    mediaDevices.devices = [
      outputDevice('airpods'),
      outputDevice('speakers'),
      inputDevice('microphone'),
    ]
    await act(async () => {
      mediaDevices.emit('devicechange')
    })

    expect(audioInstance.pause).not.toHaveBeenCalled()
  })

  it('does not pause when audio is already paused', async () => {
    const audioInstance = { paused: true, pause: vi.fn() }
    renderHook(() => usePauseOnAudioRouteChange(audioInstance, true))
    await flush()

    mediaDevices.devices = [outputDevice('speakers')]
    await act(async () => {
      mediaDevices.emit('devicechange')
    })

    expect(audioInstance.pause).not.toHaveBeenCalled()
  })

  it('does not listen when disabled', async () => {
    const audioInstance = { paused: false, pause: vi.fn() }
    renderHook(() => usePauseOnAudioRouteChange(audioInstance, false))
    await flush()

    mediaDevices.devices = [outputDevice('speakers')]
    await act(async () => {
      mediaDevices.emit('devicechange')
    })

    expect(mediaDevices.addEventListener).not.toHaveBeenCalled()
    expect(audioInstance.pause).not.toHaveBeenCalled()
  })
})
