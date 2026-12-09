import { createFileRoute } from '@tanstack/react-router'

// Owned by FE-A (detail + join/leave). See docs/HACKATHON.md task A2.
export const Route = createFileRoute('/activities/$activityId')({
  component: ActivityDetail,
})

function ActivityDetail() {
  const { activityId } = Route.useParams()
  return <main className="page-wrap px-4 pt-14">TODO(FE-A): activity {activityId}</main>
}
