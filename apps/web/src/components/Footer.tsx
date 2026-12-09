import { Link } from '@tanstack/react-router'

const year = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface/70">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="relative block size-5 rotate-[-9deg] rounded-[8px_8px_8px_3px] bg-linear-to-br from-mint to-lilac"
              aria-hidden="true"
            >
              <span className="absolute top-[6px] left-[5px] size-[1.5px] rounded-full bg-text" />
              <span className="absolute top-[6px] right-[5px] size-[1.5px] rounded-full bg-text" />
            </span>
            <p className="m-0 font-display text-[20px] font-extrabold tracking-[-0.07em]">cabss.</p>
          </div>
          <p className="m-0 mt-2 max-w-[36ch] text-sm text-body">Make a plan. Find your people.</p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <Link to="/explore" className="text-body no-underline hover:text-text">
            Explore
          </Link>
          <Link to="/activities/new" className="text-body no-underline hover:text-text">
            Host an activity
          </Link>
          <Link to="/me" className="text-body no-underline hover:text-text">
            My activities
          </Link>
        </nav>

        <p className="m-0 text-xs text-body">&copy; {year} Cabss</p>
      </div>
    </footer>
  )
}
