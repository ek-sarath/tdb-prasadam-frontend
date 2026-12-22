export function matchesSearch(name: string, searchText: string): boolean {
  return name.toLowerCase().includes(searchText.trim().toLowerCase())
}
