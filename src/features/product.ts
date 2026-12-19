import { currencies } from '../preferences'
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
  const currency = currencies.find((c) => c === offer?.priceCurrency)
  const price = String(offer?.price ?? '')
  const data =
    typeof image === 'string' && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(image)
      ? image
      : undefined
  return {
    title: entry.name.trim().slice(0, 200) as string,
    url: typeof entry.url === 'string' ? cleanUrl(entry.url) : undefined,
    category: typeof entry.category === 'string' ? (entry.category.slice(0, 100) as string) : undefined,
    availability:
      typeof offer?.availability === 'string'
        ? ['InStock', 'OutOfStock', 'PreOrder', 'SoldOut', 'LimitedAvailability']
            .find((k) => offer.availability === k || offer.availability === 'https://schema.org/' + k)
            ?.replace(/([a-z])([A-Z])/g, '$1 $2')
        : undefined,
    offer:
      currency && /^\d{1,9}(\.\d{1,2})?$/.test(price)
        ? { currency, price: parseMoney(price) }
        : undefined,
    image: data as string | undefined,
  }
}

// Decode descriptive product slugs locally. Opaque IDs are not product names.
function productName(path: string) {
  const parts = path.split('/').filter(Boolean)
  const marker = parts.findIndex((s) => /^(dp|p|product|products|item|buy)$/i.test(s))
  const slug = marker > 0 ? parts[marker - 1] : parts[marker === 0 ? 1 : parts.length - 1]
  if (!slug || !/[-_]/.test(slug)) return ''
  const words = decodeURIComponent(slug)
    .replace(/\.html?$/i, '')
    .replace(/[-_]+/g, ' ')
    .trim()
  return words.split(' ').filter((w) => /^[\p{L}]{2,}$/u.test(w)).length >= 2 ? words.slice(0, 200) : ''
}
// Read only explicit prices supplied with a shared link. Sending arbitrary
// product paths to a scraping service would leak private saved links.
export function linkDetails(value: string) {
  try {
    const url = cleanUrl(value)
    if (!url) return
    const { searchParams: q, hostname, pathname } = new URL(url)
    const title = (q.get('title') || q.get('name') || q.get('product_title') || productName(pathname))
      .trim()
      .slice(0, 200)
    const price = q.get('price') || ''
    const currency = q.get('currency')?.toUpperCase()
    const year = Number(q.get('year'))
    const category = q.get('type') || ''
    return {
      hostname,
      title,
      year: Number.isInteger(year) && year >= 1888 && year <= 2100 ? year : undefined,
      category: ['Movie', 'Series', 'Anime', 'Documentary'].find(
        (k) => k.toLowerCase() === category.toLowerCase(),
      ),
      offer:
        currency && currencies.includes(currency) && /^\d{1,9}(\.\d{1,2})?$/.test(price)
          ? { currency, price }
          : undefined,
    }
  } catch {
    return
  }
}
