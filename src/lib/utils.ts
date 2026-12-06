export { cn } from "cn"

/** Whether a nav link points at the page being shown (not a section of it). */
export function isCurrentPage(href: string) {
  if (href.includes("#")) {
    return false
  }
  const trim = (path: string) => path.replace(/(\/index\.html|\/)$/, "")
  return (
    trim(new URL(href, window.location.href).pathname) ===
    trim(window.location.pathname)
  )
}
