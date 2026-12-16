import { Fragment, useRef } from 'react'
import { Bold, Italic, List, Heading2 } from 'lucide-react'
import { changeTag, mark } from '../organize'
import type { Entry } from '../model'

export function Writing({
  draft,
  patch,
  status,
  folders,
}: {
  draft: Entry
  patch: (row: Partial<Entry>) => void
  status: string
  folders: string[]
}) {
  const box = useRef<HTMLTextAreaElement>(null)
  const tools = [
    ['Bold', '**', Bold],
    ['Italic', '_', Italic],
    ['Heading', '## ', Heading2],
    ['List', '- ', List],
  ] as const
  function format(token: string) {
    const el = box.current!
    const selected = el.value.slice(el.selectionStart, el.selectionEnd)
    const close = token.endsWith(' ') ? '' : token
    if (el.value.length + token.length + close.length > 10000) return
    const start = el.selectionStart + token.length
    el.setRangeText(token + selected + close)
    el.focus()
    el.setSelectionRange(start, start + selected.length)
    patch({ notes: el.value })
  }
  return (
    <div className="wide stack writing">
      <div className="between">
        <label>
          Folder
          <input
            list="folders"
            maxLength={45}
            value={mark(draft, 'folder')}
            placeholder="Unfiled"
            onChange={(e) => patch(changeTag(draft, 'folder', e.target.value))}
          />
        </label>
        <datalist id="folders">
          {folders.map((f) => (
            <option key={f} value={f} />
          ))}
        </datalist>
        <small role="status">{status}</small>
      </div>
      <div className="row" role="group" aria-label="Markdown formatting">
        {tools.map(([label, token, Icon]) => (
          <button
            type="button"
            className="icon-btn ghost"
            key={label}
            aria-label={label}
            title={label}
            onClick={() => format(token)}
          >
            <Icon size={18} />
          </button>
        ))}
      </div>
      <label>
        Note · plain text or Markdown
        <textarea
          ref={box}
          rows={8}
          maxLength={10000}
          value={draft.notes || ''}
          onChange={(e) => patch({ notes: e.target.value })}
          placeholder="Start writing…"
        />
      </label>
    </div>
  )
}
// Render only the toolbar's small Markdown subset. Never interpret HTML or remote media.
export function NoteText({ text }: { text: string }) {
  return (
    <div className="note-text">
      {text.split('\n').map((line, i) => {
        const parts = line
          .replace(/^## /, '')
          .replace(/^- /, '• ')
          .split(/(\*\*[^*]+\*\*|_[^_]+_)/g)
          .map((part, j) =>
            j % 2 === 0 ? (
              part
            ) : part.startsWith('_') ? (
              <em key={j}>{part.slice(1, -1)}</em>
            ) : (
              <strong key={j}>{part.slice(2, -2)}</strong>
            ),
          )
        return (
          <Fragment key={i}>
            {i > 0 && '\n'}
            {line.startsWith('## ') ? <strong className="subhead">{parts}</strong> : parts}
          </Fragment>
        )
      })}
    </div>
  )
}
