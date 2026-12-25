// "12345.6" -> "12,345.6" while typing; a second dot is ignored.
export function formatNumberInput(value) {
  const [whole, ...rest] = String(value).replace(/[^0-9.]/g, '').split('.')
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return rest.length ? `${withCommas}.${rest.join('')}` : withCommas
}

export const parseNumber = (text) => parseFloat(String(text).replace(/,/g, '')) || 0
