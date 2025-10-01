import './globals.css'
import { ThemeProvider } from 'next-themes'

export const metadata = {
  title: 'HTML Learning Hub',
  description: 'Interactive HTML learning platform with live editor and structured lessons',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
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