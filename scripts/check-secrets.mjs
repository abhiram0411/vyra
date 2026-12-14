import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
  encoding: 'utf8',
})
  .split('\0')
  .filter(Boolean)
const problems = []
const credential =
  /(?:sb_secret_[\w-]{20,}|gh[pousr]_[\w]{30,}|github_pat_[\w]{40,}|sk-(?:proj-)?[a-zA-Z0-9_-]{40,}|-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----|eyJhbGciOi[A-Za-z0-9_-]+\.[\w-]{15,}\.[\w-]{20,})/
for (const file of files) {
  if (/(^|\/)\.env(\.|$)/.test(file) && !file.endsWith('.env.example')) problems.push(file)
  else if (credential.test(readFileSync(file, 'utf8'))) problems.push(file)
}
if (problems.length) throw Error('Review possible credentials in ' + problems.join(', '))
console.log('Checked ' + files.length + ' paths for environment files and common credential patterns.')
