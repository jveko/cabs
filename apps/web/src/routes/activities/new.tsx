import { createFileRoute } from '@tanstack/react-router'

import { requireSignedIn } from '#/lib/auth-guard'

// Owned by FE-B (create form). See docs/HACKATHON.md task H1.
export const Route = createFileRoute('/activities/new')({
  beforeLoad: () => requireSignedIn(),
  component: NewActivity,
})

function NewActivity() {
  return <main className="page-wrap px-4 pt-14">TODO(FE-B): create activity form</main>
}
