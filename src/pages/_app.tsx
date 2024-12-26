/* eslint-disable react-refresh/only-export-components */
import type { AppProps, AppType } from 'next/app'
import { ThemeProvider } from 'next-themes'
import { Geist } from 'next/font/google'
import { useEffect } from 'react'
import { LoginDialog } from '~pipra/components/LoginDialog'
import { PipraNetworkConnector } from '~pipra/components/PipraNetworkConnector'
import { useInitializeClientInfo } from '~pipra/hooks/loginHooks'
import { trpc } from '~pipra/lib/trpc'
import '~pipra/lib/i18n'
import '~pipra/styles/globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const App: AppType = ({ Component, pageProps }: AppProps) => {
  const initializeClientInfo = useInitializeClientInfo()

  useEffect(() => {
    initializeClientInfo()
  }, [initializeClientInfo])

  return (
    <ThemeProvider defaultTheme="dark" attribute="class">
      <main className={geistSans.className}>
        <LoginDialog />
        <PipraNetworkConnector />
        <Component {...pageProps} />
      </main>
    </ThemeProvider>
  )
}

export default trpc.withTRPC(App)
