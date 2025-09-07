export const languageNames: Record<string, string> = {
  'en': 'English',
  'ro': 'Romanian',
  'fr': 'French',
  'de': 'German',
  'es': 'Spanish',
  'it': 'Italian',
  'pt': 'Portuguese',
  'nl': 'Dutch',
  'pl': 'Polish',
  'ru': 'Russian'
}

/**
 * Get language name from language code
 * @param code - Language code (e.g., 'en', 'ro')
 * @returns Human-readable language name
 */
export const getLanguageName = (code?: string): string => {
  if (!code) return 'Not specified'
  return languageNames[code] || code
}

/**
 * Get all available language options for forms
 * @returns Array of language options with code and name
 */
export const getLanguageOptions = () => {
  return Object.entries(languageNames).map(([code, name]) => ({
    value: code,
    label: name
  }))
} 
