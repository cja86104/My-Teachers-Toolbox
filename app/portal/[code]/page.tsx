import { PortalViewClient } from './portal-view-client'

export default async function PublicPortalPage({
  params,
}: {
  params: Promise<{ code: string }>
}) {
  const { code } = await params

  return <PortalViewClient code={code} />
}
