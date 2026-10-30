import {createFileRoute} from '@tanstack/react-router'

export const Route = createFileRoute('/$workspace/settings/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Select a settings page from the sidebar.</div>
}
