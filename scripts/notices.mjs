// Build a redistributable inventory from installed, locked packages. Deduplicate
// identical license texts while preserving every author attribution.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
const { packages } = JSON.parse(readFileSync('package-lock.json', 'utf8'))
const licenses = new Map()
const summary = []
for (const [path, item] of Object.entries(packages)) {
  if (!path || item.dev || !existsSync(path + '/package.json')) continue
  const pkg = JSON.parse(readFileSync(path + '/package.json', 'utf8'))
  const files = readdirSync(path).filter((f) => /^(licen[cs]e|notice|copying)(\.(md|txt))?$/i.test(f))
  const id = pkg.name + '@' + item.version
  summary.push(
    id +
      ' — ' +
      (item.license || pkg.license || 'See source') +
      ' — https://www.npmjs.com/package/' +
      pkg.name +
      '/v/' +
      item.version,
  )
  for (const file of files) {
    const license = readFileSync(path + '/' + file, 'utf8').trim()
    licenses.set(license, [...(licenses.get(license) || []), id])
  }
}
const notices = [
  'YourVerse third-party software notices',
  'Fraunces Italic, Latin subset (SIL OFL 1.1), see /design/fraunces-ofl.txt',
  'React Bits BlurText adaptation: see /design/react-bits-license.txt',
  'React Three Fiber: see /design/fiber-license.txt',
  'Globe coastlines adapted from Natural Earth 1:110m land, public domain. https://www.naturalearthdata.com/',
  'Food nutrition data from TempoLife (https://tempolife.app), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Selected and reordered USDA SR Legacy data per 100 g.',
  'Tesseract English data from @tesseract.js-data/eng 1.0.0, MIT packaging; English traineddata from tessdata_fast under Apache 2.0.',
  ...summary.sort(),
]
for (const [text, packages] of licenses)
  notices.push('', '==== ' + packages.sort().join(', ') + ' ====', '', text)
writeFileSync('dist/licenses.txt', notices.join('\n') + '\n')
