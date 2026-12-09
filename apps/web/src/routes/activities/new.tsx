import { createFileRoute } from '@tanstack/react-router'

import { CreateActivityForm } from '#/features/host/create-activity-form'

export const Route = createFileRoute('/activities/new')({
  head: () => ({
    meta: [{ title: 'Create an activity — cabss.' }],
  }),
  component: NewActivity,
})

function NewActivity() {
  return <CreateActivityForm />
}
