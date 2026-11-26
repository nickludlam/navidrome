import { useTranslate } from 'react-admin'
import { useDispatch, useSelector } from 'react-redux'
import { setPauseOnAudioRouteChange } from '../actions'
import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  Switch,
} from '@material-ui/core'

export const PauseOnAudioRouteChangeToggle = () => {
  const translate = useTranslate()
  const dispatch = useDispatch()
  const currentSetting = useSelector(
    (state) => state.settings.pauseOnAudioRouteChange ?? false,
  )
  const notAvailable = !navigator.mediaDevices?.addEventListener

  return (
    <FormControl>
      <FormControlLabel
        control={
          <Switch
            id={'pause-on-audio-route-change'}
            color="primary"
            checked={currentSetting}
            disabled={notAvailable}
            onChange={(event) =>
              dispatch(setPauseOnAudioRouteChange(event.target.checked))
            }
          />
        }
        label={
          <span>
            {translate('menu.personal.options.pause_on_audio_route_change')}
          </span>
        }
      />
      {notAvailable && (
        <FormHelperText id="pause-on-audio-route-change-disabled-helper-text">
          {translate('message.pause_on_audio_route_change_not_available')}
        </FormHelperText>
      )}
    </FormControl>
  )
}
