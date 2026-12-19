import { pageLabel } from '../contract'
import { plainTags, mark } from '../organize'
import { modules, money, nutrition, rounded, spending, type Entry } from '../model'
export function searchText(r: Entry) {
  return [
    r.title,
    r.reason,
    r.notes,
    plainTags(r),
    mark(r, 'folder'),
    r.url,
    r.location,
    r.category,
    r.ocr,
    r.status,
    r.garment,
    r.color,
    r.sets?.map((s) => s.exercise).join(' '),
    r.items?.map((i) => i.text).join(' '),
  ]
    .join(' ')
    .toLowerCase()
}
export function search(rows: Entry[], input: string, today: string, profile: Entry) {
  const q = input
    .trim()
    .toLowerCase()
    .replace(/[?!.]+$/, '')
  const all = rows.filter((r) => r.kind !== 'profiles')
  const currency = profile.currency!
  const month = today.slice(0, 7)
  if (/\b(spent|spend|spending|expenses|budget)\b/.test(q)) {
    const period = /\btoday\b/.test(q) ? today : month
    const relevant = all.filter(
      (r) =>
        r.day?.startsWith(period) &&
        r.currency === currency &&
        r.kind === 'transactions' &&
        ['Expense', 'Refund'].includes(r.status || ''),
    )
    const { net } = spending(relevant, month, currency)
    const budget = spending(all, month, currency).budget
    return {
      found: relevant,
      answer:
        'Net spending for ' +
        period +
        ' is ' +
        money(net, currency) +
        (period === month && budget
          ? ' · ' + money(budget - net, currency) + ' left in your budget'
          : ''),
    }
  }
  if (
    /\b(water|protein|calories|carbs|fibre)\b/.test(q) &&
    /\b(today|how much|how many|total)\b/.test(q)
  ) {
    const n = nutrition(all, today)
    const found = all.filter(
      (r) =>
        r.day === today &&
        ((r.kind === 'drinks' && r.category === 'Water') ||
          (r.kind === 'foods' && r.status === 'Consumed')),
    )
    const grams = (k: 'protein' | 'carbs' | 'fibre') =>
      rounded(n[k]) + ' g ' + k + (n.unknown.has(k) ? ' (partial)' : '')
    return {
      found,
      answer: found.length
        ? [
            today,
            rounded(n.calories) + ' kcal' + (n.unknown.has('calories') ? ' (partial)' : ''),
            grams('protein'),
            grams('carbs'),
            grams('fibre'),
            n.water + ' ml water',
          ].join(' · ')
        : 'No meals or water recorded today.',
    }
  }
  const last = /\b(last|latest|previous)\b/.test(q)
  const words = q
    .split(/\s+/)
    .filter(
      (w) =>
        ![
          'where',
          'is',
          'my',
          'last',
          'latest',
          'previous',
          'what',
          'did',
          'i',
          'how',
          'much',
          'the',
          'was',
          'a',
          'do',
          'keep',
          'when',
          'are',
          'put',
        ].includes(w),
    )
  const found = all.filter((r) => {
    const text = searchText(r) + ' ' + pageLabel(modules[r.kind]).toLowerCase() + ' ' + r.kind
    return words.every((w) => text.includes(w))
  })
  if (last) {
    const results = found
      .filter((r) => r.kind !== 'workouts' || r.status === 'Completed')
      .sort((a, b) => (b.day || b.created || '').localeCompare(a.day || a.created || ''))
    const recent = results[0]
    if (recent)
      return {
        found: results,
        answer:
          'Most recent · ' + recent.title + ' · ' + (recent.day || recent.created?.slice(0, 10) || ''),
      }
  }
  if (/^where\b/.test(q)) {
    const located = found.find((r) => r.kind === 'inventory' && r.location)
    if (located)
      return { found, answer: located.title + ' was last recorded at ' + located.location + '.' }
  }
  return { found, answer: '' }
}
