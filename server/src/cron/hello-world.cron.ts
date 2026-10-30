import {Cron} from 'croner'

import {useWideLog, withWideLog} from '../lib/logger'

export default new Cron(
  '0 * * * *',
  {name: 'Sync'},
  withWideLog('cron:hello-world', async () => {
    const log = useWideLog()

    log.info('This is some info.')
  })
)
