import { describe, it, expect } from 'vitest'
import { settingsReducer } from './settingsReducer'
import {
  SET_PAUSE_ON_AUDIO_ROUTE_CHANGE,
  SET_SIDEBAR_PLAYLISTS_FAVOURITES,
  setPauseOnAudioRouteChange,
  setSidebarPlaylistsOnlyFavourites,
} from '../actions'

describe('settingsReducer', () => {
  it('defaults sidebarPlaylistsOnlyFavourites to false', () => {
    const state = settingsReducer(undefined, { type: 'UNKNOWN' })
    expect(state.sidebarPlaylistsOnlyFavourites).toBe(false)
  })

  it('enables the flag via the action creator', () => {
    const state = settingsReducer(
      undefined,
      setSidebarPlaylistsOnlyFavourites(true),
    )
    expect(state.sidebarPlaylistsOnlyFavourites).toBe(true)
  })

  it('disables the flag and preserves other settings', () => {
    const initial = settingsReducer(undefined, { type: 'UNKNOWN' })
    const on = settingsReducer(initial, {
      type: SET_SIDEBAR_PLAYLISTS_FAVOURITES,
      data: true,
    })
    const off = settingsReducer(on, {
      type: SET_SIDEBAR_PLAYLISTS_FAVOURITES,
      data: false,
    })
    expect(off.sidebarPlaylistsOnlyFavourites).toBe(false)
    expect(off.notifications).toEqual(initial.notifications)
    expect(off.toggleableFields).toEqual(initial.toggleableFields)
  })

  it('defaults pauseOnAudioRouteChange to false', () => {
    const state = settingsReducer(undefined, { type: 'UNKNOWN' })
    expect(state.pauseOnAudioRouteChange).toBe(false)
  })

  it('toggles pauseOnAudioRouteChange and preserves other settings', () => {
    const initial = settingsReducer(undefined, { type: 'UNKNOWN' })
    const off = settingsReducer(initial, {
      type: SET_PAUSE_ON_AUDIO_ROUTE_CHANGE,
      data: false,
    })
    expect(off.pauseOnAudioRouteChange).toBe(false)
    expect(off.notifications).toEqual(initial.notifications)
    expect(off.toggleableFields).toEqual(initial.toggleableFields)

    const on = settingsReducer(off, setPauseOnAudioRouteChange(true))
    expect(on.pauseOnAudioRouteChange).toBe(true)
  })
})
