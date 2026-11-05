import {createQueryKeyStore} from '@lukemorales/query-key-factory'

export const queries = createQueryKeyStore({
  sso: {
    provider: (providerId: string) => [providerId],
  },
  workspaces: {
    all: null,
  },
  invitations: {
    all: null,
  },
  devices: {
    sessions: null,
  },
  sessions: {
    all: null,
  },
  profile: {
    me: null,
  },
  oauth: {
    client: (clientId: string) => [clientId],
  },
  apiKeys: {
    all: null,
  },
  publishTargets: {
    detail: (targetId: string) => [targetId],
  },
})
