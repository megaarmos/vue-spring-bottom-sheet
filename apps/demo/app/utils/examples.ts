export const behaviors = [
  {
    id: 'snap-points',
    title: 'Snap points',
    description: 'Drag or jump between fixed heights.',
    icon: 'snap',
  },
  {
    id: 'content-height',
    title: 'Content height',
    description: 'Resize the sheet to fit its contents.',
    icon: 'resize',
  },
  {
    id: 'custom-styles',
    title: 'Custom styles',
    description: 'Style a floating sheet with a photo header.',
    icon: 'palette',
  },
  {
    id: 'scrollable',
    title: 'Scrollable content',
    description: 'Scroll a list inside a resizable sheet.',
    icon: 'scroll',
  },
  {
    id: 'custom-scroller',
    title: 'Custom scroller',
    description: 'Keep controls fixed as a list scrolls.',
    icon: 'list',
  },
  {
    id: 'avoid-keyboard',
    title: 'Keyboard avoidance',
    description: 'Keep inputs above the on-screen keyboard.',
    icon: 'keyboard',
  },
  {
    id: 'scrollable-snap-points',
    title: 'Scrolling with snap points',
    description: 'Drag up to unlock scrolling. The snap controls stay at the bottom of the sheet.',
    icon: 'list',
  },
  {
    id: 'disable-drag',
    title: 'Disable drag',
    description: 'Swipe the list sideways to temporarily disable dragging from the content.',
    icon: 'lock',
  },
  {
    id: 'a11y',
    title: 'Accessible sheet',
    description: 'Focus stays inside the sheet and returns to the trigger on close.',
    icon: 'person',
  },
  {
    id: 'reduced-motion',
    title: 'Reduced motion',
    description: 'Sheet transitions are disabled for this example.',
    icon: 'motion',
  },
  {
    id: 'full-screen',
    title: 'Full screen',
    description: 'Open a sheet that fills the entire screen.',
    icon: 'phone',
  },
  {
    id: 'shadow-dom',
    title: 'Shadow DOM',
    description: 'Open a sheet with its own styles inside a shadow root.',
    icon: 'shadow',
  },
  {
    id: 'stacked-sheets',
    title: 'Stacked sheets',
    description: 'Open up to four sheets, then dismiss them one at a time.',
    icon: 'layers',
  },
] as const

export const showcases = [
  {
    id: 'travel-planner',
    title: 'Travel planner',
    description: 'Explore a lakeside itinerary and plan your visit.',
  },
  {
    id: 'apple-music',
    title: 'Music player',
    description: 'An album browser and an expandable player.',
  },
  {
    id: 'food-order',
    title: 'Food ordering',
    description: 'Customize a pizza and add it to your bag.',
  },
  {
    id: 'cinema',
    title: 'Movie tickets',
    description: 'Choose a showtime and pick your seats.',
  },
  {
    id: 'city-map',
    title: 'City map',
    description: 'Explore places around Aveline with a floating suggestions sheet.',
  },
  {
    id: 'team-message',
    title: 'Team message',
    description: 'Search for a channel or conversation.',
  },
] as const

export const examples = [...showcases, ...behaviors]
