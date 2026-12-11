import {CheckmarkCircle02Icon, DashedLineCircleIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {Button as ButtonPrimitive} from 'react-aria-components'
import type {Language, Translation} from 'server/zero/schema'
import {cn} from 'tailwind-variants'

import {Hint} from '#/components/blocks/hint'
import {useZero} from '#/lib/zero/use-zero'

interface CellVerificationProps {
  translation: Translation | undefined
  language: Language
  /** Everyone but viewers may verify, also languages they can't edit. */
  canVerify: boolean
}

/** Base-language text and missing translations aren't reviewed, so their cells have no verification status. */
function hasVerificationStatus(translation: Translation | undefined, language: Language) {
  return !language.isBase && Boolean(translation?.value)
}

/** Whether the cell always shows the verified check, so its text has to leave room for it. */
export function showsVerifiedCheck(translation: Translation | undefined, language: Language) {
  return hasVerificationStatus(translation, language) && Boolean(translation?.isVerified)
}

/**
 * Goes in the top-right corner of a translation cell. Verified translations always show a check; unverified is the
 * usual state, so for non-viewers it only appears on hover or focus, as a button to verify. Either one toggles.
 */
export function CellVerification({translation, language, canVerify}: CellVerificationProps) {
  const {mutators, attemptMutation} = useZero()
  if (!translation || !hasVerificationStatus(translation, language)) return null

  const {isVerified} = translation
  const label = isVerified ? 'Verified' : 'Not verified yet'
  const icon = (
    <HugeiconsIcon
      icon={isVerified ? CheckmarkCircle02Icon : DashedLineCircleIcon}
      className={cn('size-3.5', isVerified ? 'text-primary' : 'text-muted-foreground/70')}
    />
  )

  if (!canVerify) {
    if (!isVerified) return null
    return (
      <Hint label={label}>
        <span role="img" aria-label={label} tabIndex={-1} className="flex p-1.5">
          {icon}
        </span>
      </Hint>
    )
  }

  return (
    // Clicks would otherwise bubble to the cell and start editing it.
    <div onClick={event => event.stopPropagation()}>
      <Hint label={isVerified ? 'Verified · click to mark unverified' : 'Not verified yet · click to verify'}>
        <ButtonPrimitive
          aria-label={isVerified ? 'Mark unverified' : 'Verify'}
          onPress={() =>
            void attemptMutation(
              mutators.translations.setVerified({id: translation.id, isVerified: !isVerified}),
              async () => undefined
            )
          }
          className={cn(
            'focus-visible:bg-muted flex rounded-sm p-1.5 outline-none',
            !isVerified && 'opacity-0 group-hover/cell:opacity-100 group-focus-within/cell:opacity-100'
          )}
        >
          {icon}
        </ButtonPrimitive>
      </Hint>
    </div>
  )
}
