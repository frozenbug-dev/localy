import {Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage} from '#/components/ui/breadcrumb.tsx'

export function WorkspaceBreadcrumbs() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbPage>Home</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
