import type { Metadata, Viewport } from 'next'
import { Inter, Source_Sans_3 } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'

import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const sourceSans = Source_Sans_3({ subsets: ['latin'], variable: '--font-source-sans' })

export const metadata: Metadata = {
  title: 'ExamNation - Plateforme Nationale des Resultats d\'Examens',
  description: 'Plateforme intelligente et securisee pour la gestion et la publication des resultats d\'examens nationaux - CEPE, BEPC, BAC, Concours',
}

export const viewport: Viewport = {
  themeColor: '#1e5091',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${inter.variable} ${sourceSans.variable} font-sans antialiased`}>
        {/* Bandeau institutionnel */}
        <div className="h-2 w-full bg-gradient-to-r from-primary via-accent to-secondary" />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
