import { cleanUrl, parseMoney } from '../model'

// Only read structured product facts the user supplies. Never execute embedded
// markup or fetch arbitrary listing or image URLs.
export function product(json: string) {
  if (json.length > 750000) throw Error('Choose a smaller product file.')
  const doc = JSON.parse(json)
  const items = Array.isArray(doc) ? doc : (doc?.['@graph'] ?? [doc])
  if (!Array.isArray(items)) throw Error('Invalid product data.')
  const entry = items.find((p) => p?.['@type'] === 'Product')
  if (typeof entry?.name !== 'string' || !entry.name.trim())
    throw Error('Choose a Schema.org Product file.')
  const first = Array.isArray(entry.image) ? entry.image[0] : entry.image
  const image = typeof first === 'string' ? first : first?.contentUrl || first?.url
  const offer = Array.isArray(entry.offers) ? entry.offers[0] : entry.offers
  const currency = ['INR', 'EUR', 'USD', 'AUD', 'GBP', 'CAD'].find((c) => c === offer?.priceCurrency)
  const price = String(offer?.price ?? '')
  const data =
    typeof image === 'string' && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(image)
      ? image
      : undefined
  return {
    title: entry.name.trim().slice(0, 200) as string,
    url: typeof entry.url === 'string' ? cleanUrl(entry.url) : undefined,
    category: typeof entry.category === 'string' ? (entry.category.slice(0, 100) as string) : undefined,
    offer:
      currency && /^\d{1,9}(\.\d{1,2})?$/.test(price)
        ? { currency, price: parseMoney(price) }
        : undefined,
    image: data as string | undefined,
  }
}
