import { createFileRoute } from '@tanstack/react-router'

import { requireSignedIn } from '#/lib/auth-guard'

// Owned by FE-B (hosting / joined tabs). See docs/HACKATHON.md task H2.
export const Route = createFileRoute('/me')({
  beforeLoad: () => requireSignedIn(),
  component: MyActivities,
})

function MyActivities() {
  return <main className="page-wrap px-4 pt-14">TODO(FE-B): my activities</main>
}
