import { navigateTo } from '#app'

/**
 * Handles search functionality with special case for UI-related terms
 * @param searchQuery The user's search query
 */
export function handleSearch(searchQuery: string): void {
  if (!searchQuery.trim()) return
  
  const uiRelatedTerms = ['ui', 'component', 'nuxt', 'interface', 'design', 'button', 'input', 'form', 'datepicker', 'calendar']
  
  const containsUITerm = uiRelatedTerms.some(term => 
    searchQuery.toLowerCase().includes(term)
  )
  
  if (containsUITerm) {
    window.open('https://ui.nuxt.com/getting-started', '_blank')
  } else {
    navigateTo({
      path: '/courses',
      query: { 
        q: searchQuery 
      }
    })
  }
} 
