import {useQuery} from '@rocicorp/zero/react'
import {queries} from 'server/zero/queries'

import {UserAvatar} from '#/components/blocks/user-avatar'

interface MemberAvatarProps {
  /** Workspace member id; renders nothing when empty. */
  memberId: string | null | undefined
  size?: 'sm' | 'default' | 'lg'
}

/** Avatar for a workspace member, loading the member and their user through Zero. */
export function MemberAvatar({memberId, size}: MemberAvatarProps) {
  const [member] = useQuery(memberId && queries.memberQueries.getMember({id: memberId}))
  if (!memberId) return <span className="size-6 shrink-0" />

  return <UserAvatar user={member?.user} size={size} withHint />
}
