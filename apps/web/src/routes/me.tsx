import { createFileRoute } from '@tanstack/react-router'

// Owned by FE-B (hosting / joined tabs). See docs/HACKATHON.md task H2.
export const Route = createFileRoute('/me')({
  component: MyActivities,
})

function MyActivities() {
  return <main className="page-wrap px-4 pt-14">TODO(FE-B): my activities</main>
}
