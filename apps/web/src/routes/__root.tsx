import { HeadContent, Link, Scripts, createRootRouteWithContext } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { ClerkProvider } from '@clerk/tanstack-react-start'
import Footer from '../components/Footer'
import Header from '../components/Header'
import { ActionLink } from '../components/action'
import { Page, PageHeading } from '../components/page'
import { Toaster } from '../components/ui/sonner'
import { clerkPublishableKey } from '../lib/clerk-config'

import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'

import appCss from '../styles.css?url'

import type { QueryClient } from '@tanstack/react-query'

interface MyRouterContext {
  queryClient: QueryClient
}

const THEME_INIT_SCRIPT = `(function(){try{document.documentElement.style.colorScheme='light'}catch(e){}})();`

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Cabs — find people for your next activity',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

/** Paper-and-ink 404 so a mistyped link still looks like the product. */
function NotFound() {
  return (
    <Page>
      <PageHeading
        kicker="404"
        title="Nothing here."
        description="That page doesn't exist. The meetups are still where you left them."
      />
      <div className="flex flex-wrap items-center gap-4">
        <ActionLink to="/explore">Explore meetups</ActionLink>
        <Link to="/" className="text-[14px] font-semibold text-body hover:text-text">
          Back home
        </Link>
      </div>
    </Page>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const shell = (
    <>
      <Header />
      {children}
      <Footer />
      <Toaster />
      <TanStackDevtools
        config={{
          position: 'bottom-right',
        }}
        plugins={[
          {
            name: 'Tanstack Router',
            render: <TanStackRouterDevtoolsPanel />,
          },
          TanStackQueryDevtools,
        ]}
      />
      <Scripts />
    </>
  )

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="antialiased [overflow-wrap:anywhere]">
        {/* Without a publishable key ClerkProvider throws, so fall back to plain children. */}
        {clerkPublishableKey ? (
          <ClerkProvider publishableKey={clerkPublishableKey}>{shell}</ClerkProvider>
        ) : (
          shell
        )}
      </body>
    </html>
  )
}
