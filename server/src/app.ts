import {evlog} from 'evlog/hono'
import {contextStorage} from 'hono/context-storage'

import {ENV} from './env'
import {withErrorHandler} from './lib/middlewares/error.middleware'
import {withRequestContext} from './lib/middlewares/req.middeware'
import {registerOpenAPI} from './lib/openapi'
import {createHono} from './lib/util/hono'
import {router} from './routes'

const app = createHono()
const {generateSDK} = registerOpenAPI(app)

app.use(contextStorage())
app.use(evlog())

app.onError(withErrorHandler())
app.use(withRequestContext())

app.route('/', router)

if (ENV.NODE_ENV === 'development') {
  generateSDK()
}

export {app}
