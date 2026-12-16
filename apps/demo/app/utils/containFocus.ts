export function containFocus(event: KeyboardEvent) {
  if (event.key !== 'Tab' || !(event.currentTarget instanceof HTMLElement)) return
  const controls = [
    ...event.currentTarget.querySelectorAll<HTMLElement>(
      'button:enabled, input:enabled, a[href], textarea:enabled, select:enabled, [tabindex="0"]',
    ),
  ].filter((element) => !element.closest('[inert]') && element.getClientRects().length > 0)
  const first = controls[0]
  const last = controls.at(-1)
  // A dialog may initially focus its non-tabbable heading, including inside a shadow root.
  const atHeading = event.target instanceof HTMLElement && event.target.tabIndex < 0
  if (event.shiftKey && (event.target === first || atHeading)) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && (event.target === last || atHeading)) {
    event.preventDefault()
    first?.focus()
  }
}
