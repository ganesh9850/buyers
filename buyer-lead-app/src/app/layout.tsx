'use client'

import Link from 'next/link'
import { useAuth } from '../../lib/auth/auth'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { token, logout } = useAuth()

  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link> |{' '}
          {token ? (
            <>
              <Link href="/buyers">Leads</Link> |{' '}
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <Link href="/login">Login</Link>
          )}
        </nav>
        <hr />
        {children}
      </body>
    </html>
  )
}
