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
  profile: {
    me: null,
  },
  publishTargets: {
    detail: (targetId: string) => [targetId],
  },
})
