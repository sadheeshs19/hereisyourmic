export type Topic = { category: string; text: string }

export const CATEGORIES = ['All Topics', 'Technology', 'Business', 'Culture', 'Philosophy', 'Hot Takes']

export const CATEGORY_COLOR: Record<string, string> = {
  Technology: '#0284C7',
  Business: '#059669',
  Culture: '#DB2777',
  Philosophy: '#7C3AED',
  'Hot Takes': '#D97706',
}

export const TOPICS: Topic[] = [
  { category: 'Technology', text: 'Is AI making us worse thinkers?' },
  { category: 'Technology', text: "The app you'd delete from everyone's phone." },
  { category: 'Business', text: 'The meeting that should have been an email.' },
  { category: 'Business', text: 'Defend or destroy hustle culture in 60 seconds.' },
  { category: 'Culture', text: 'Roast the middle seat on an airplane.' },
  { category: 'Culture', text: "A trend you're embarrassed you followed." },
  { category: 'Philosophy', text: 'Is free will an illusion?' },
  { category: 'Philosophy', text: 'What do we actually owe strangers?' },
  { category: 'Hot Takes', text: 'Cereal is a soup. Defend it.' },
  { category: 'Hot Takes', text: 'Remote work made us worse colleagues.' },
]
