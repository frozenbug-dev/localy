import {Avatar, AvatarFallback, AvatarImage} from '#/components/ui/avatar'

import {Hint} from './hint'

export interface AvatarUser {
  name: string
  email?: string
  image?: string | null
}

interface UserAvatarProps {
  user: AvatarUser | undefined
  size?: 'sm' | 'default' | 'lg'
  /** Show the name and email on hover. */
  withHint?: boolean
}

export function UserAvatar({user, size = 'sm', withHint = false}: UserAvatarProps) {
  const avatar = (
    <Avatar size={size}>
      {user?.image && <AvatarImage src={user.image} alt="" />}
      <AvatarFallback className="text-[10px] font-medium uppercase">{initials(user?.name ?? '?')}</AvatarFallback>
    </Avatar>
  )
  if (!withHint || !user) return avatar

  return <Hint label={user.email ? `${user.name} · ${user.email}` : user.name}>{avatar}</Hint>
}

function initials(name: string) {
  const words = name.trim().split(/\s+/)
  return words.length > 1 ? `${words[0]![0]}${words.at(-1)![0]}` : name.slice(0, 2)
}
