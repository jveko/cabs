import { Link } from '@tanstack/react-router'

const year = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="mt-16 border-t-2 border-ink">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <p className="m-0 font-display text-[26px] font-black italic">cabss.</p>
          <p className="m-0 mt-1 max-w-[36ch] text-sm text-ink-soft">
            Make a plan. Find your people.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <Link to="/explore" className="no-underline hover:underline">
            Explore
          </Link>
          <Link to="/activities/new" className="no-underline hover:underline">
            Host an activity
          </Link>
          <Link to="/me" className="no-underline hover:underline">
            My activities
          </Link>
        </nav>

        <p className="m-0 text-xs text-ink-soft">&copy; {year} Cabss</p>
      </div>
      <div className="checker h-2.5 border-t-2 border-ink" aria-hidden="true" />
    </footer>
  )
}
