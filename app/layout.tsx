import type { Metadata } from 'next'
import './globals.css'
import { ProfileProvider } from './contexts/ProfileContext'

export const metadata: Metadata = {
  title: 'SIGEF-Obras - Sistema Integrado de Gestão e Fiscalização',
  description: 'Sistema Integrado de Gestão e Fiscalização de Obras',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
      </head>
      <body>
        <ProfileProvider>{children}</ProfileProvider>
      </body>
    </html>
  )
}



