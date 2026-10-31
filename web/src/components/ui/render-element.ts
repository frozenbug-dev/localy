import {createElement, type HTMLAttributes, type JSX, type ReactElement} from 'react'

type IntrinsicTag = keyof JSX.IntrinsicElements & keyof HTMLElementTagNameMap

/**
 * React-aria style polymorphism: `render={props => <Link {...props} to="/" />}`.
 * The component builds the DOM props (class names, data attributes, children) and the caller spreads
 * them onto whatever element it renders.
 */
export type RenderProp = (props: HTMLAttributes<HTMLElement>) => ReactElement

/**
 * The render props are typed as common HTML attributes (not the default tag's), so a `<button>`
 * component can render a router `<Link>` without casts.
 */
export type PolymorphicProps<Tag extends IntrinsicTag> = JSX.IntrinsicElements[Tag] & {render?: RenderProp}

interface RenderElementOptions<Tag extends IntrinsicTag> {
  tag: Tag
  props: JSX.IntrinsicElements[Tag]
  render: RenderProp | undefined
  /** Becomes `data-*` attributes; `false`/`undefined` values are omitted (e.g. `{active: false}`). */
  data?: Record<string, string | boolean | undefined>
}

export function renderElement<Tag extends IntrinsicTag>({tag, props, render, data}: RenderElementOptions<Tag>) {
  const domProps = {...props, ...dataAttributes(data)} as JSX.IntrinsicElements[Tag]
  return render ? render(domProps as HTMLAttributes<HTMLElement>) : createElement(tag, domProps)
}

function dataAttributes(data: RenderElementOptions<IntrinsicTag>['data']) {
  return Object.fromEntries(
    Object.entries(data ?? {})
      .filter(([, value]) => value !== undefined && value !== false)
      .map(([key, value]) => [`data-${key}`, value === true ? '' : value])
  )
}
