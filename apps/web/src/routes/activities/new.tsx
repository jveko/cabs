import { createFileRoute } from '@tanstack/react-router'

import { CreateActivityForm } from '#/features/host/create-activity-form'
import { requireSignedIn } from '#/lib/auth-guard'

export const Route = createFileRoute('/activities/new')({
  beforeLoad: () => requireSignedIn(),
  head: () => ({
    meta: [{ title: 'Create an activity - cabss.' }],
  }),
  component: NewActivity,
})

function NewActivity() {
  return <CreateActivityForm />
}
