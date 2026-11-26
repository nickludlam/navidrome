import { useEffect } from 'react'

// The OS does not pause an <audio> element when its output device goes away
// (e.g. AirPods switch to another device); it just keeps playing through the
// new default output. Pause here so a route change does not keep the song
// running where the listener cannot hear it.
export const usePauseOnAudioRouteChange = (audioInstance, enabled = false) => {
  useEffect(() => {
    if (!enabled) {
      return undefined
    }
    const mediaDevices = navigator.mediaDevices
    if (!audioInstance || !mediaDevices?.addEventListener) {
      return undefined
    }

    let cancelled = false
    let baseline = []
    let baselineReady = false

    const listOutputDevices = () =>
      mediaDevices
        .enumerateDevices()
        .then((devices) =>
          devices
            .filter((device) => device.kind === 'audiooutput')
            .map((device) => device.deviceId)
            .sort(),
        )
        .catch(() => null)

    listOutputDevices().then((ids) => {
      if (!cancelled && ids && !baselineReady) {
        baseline = ids
        baselineReady = true
      }
    })

    const onDeviceChange = () => {
      listOutputDevices().then((ids) => {
        if (cancelled || !ids) {
          return
        }
        // Only a removed device is a lost route. Adding a device (e.g.
        // plugging in headphones) should not interrupt playback.
        if (
          baselineReady &&
          !baseline.every((id) => ids.includes(id)) &&
          !audioInstance.paused
        ) {
          audioInstance.pause()
        }
        baseline = ids
        baselineReady = true
      })
    }

    mediaDevices.addEventListener('devicechange', onDeviceChange)
    return () => {
      cancelled = true
      mediaDevices.removeEventListener('devicechange', onDeviceChange)
    }
  }, [audioInstance, enabled])
}
