export function getImageUrl(name: string): string {
  return new URL(`/src/assets/images/${name}`, import.meta.url).href
}

export function getAvatarPlaceholder(name: string): string {
  const colors = ['#5A8F6E', '#D4895E', '#6B8E9F', '#9F7F6B', '#7F6B9F']
  const index = name.charCodeAt(0) % colors.length
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="50" fill="${colors[index]}"/>
      <text x="50" y="60" text-anchor="middle" font-size="36" fill="white" font-family="Arial">${name.charAt(0).toUpperCase()}</text>
    </svg>`
  )}`
}
