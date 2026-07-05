"use client"

import { useTheme } from "next-themes"
import { useEffect } from "react"

// Inlined SVG content from app/icon.svg and app/icon-dark.svg.
// Using data URLs avoids any dependency on file-serving — app/ files other than
// icon.svg are not automatically served as static assets by Next.js.
const DARK_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0a0a0a"/><text x="50%" y="55%" font-family="Georgia, 'Times New Roman', serif" font-size="22" font-weight="bold" fill="#ffffff" dominant-baseline="middle" text-anchor="middle">4</text></svg>`
)

const LIGHT_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#ffffff"/><text x="50%" y="55%" font-family="Georgia, 'Times New Roman', serif" font-size="22" font-weight="bold" fill="#0a0a0a" dominant-baseline="middle" text-anchor="middle">4</text></svg>`
)

export function FaviconSyncer() {
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    if (!resolvedTheme) return

    document.querySelector('#favicon-theme')?.remove()

    const link = document.createElement('link')
    link.id = 'favicon-theme'
    link.rel = 'icon'
    link.type = 'image/svg+xml'
    link.href = `data:image/svg+xml,${resolvedTheme === 'dark' ? DARK_SVG : LIGHT_SVG}`
    document.head.appendChild(link)
  }, [resolvedTheme])

  return null
}
