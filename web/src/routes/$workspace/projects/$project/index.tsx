import {createFileRoute, redirect} from '@tanstack/react-router'

export const Route = createFileRoute('/$workspace/projects/$project/')({
  beforeLoad: ({params}) => {
    throw redirect({to: '/$workspace/projects/$project/translations', params})
  },
})
