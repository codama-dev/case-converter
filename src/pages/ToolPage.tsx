import { Check, Copy } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ShareModal, isShareDismissed } from '@/components/ShareModal'
import { PageHeader } from '@/pages/PageHeader'

// --- Case conversion functions ---

function toWords(text: string): string[] {
  return text
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[_\-./]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

function toUpperCase(text: string): string {
  return text.toUpperCase()
}

function toLowerCase(text: string): string {
  return text.toLowerCase()
}

function toTitleCase(text: string): string {
  return text.replace(
    /\w\S*/g,
    w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
  )
}

function toSentenceCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/(^\s*\w|[.!?]\s+\w)/g, c => c.toUpperCase())
}

function toCamelCase(text: string): string {
  const words = toWords(text)
  if (words.length === 0) return text
  return words
    .map((w, i) =>
      i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
    )
    .join('')
}

function toPascalCase(text: string): string {
  const words = toWords(text)
  if (words.length === 0) return text
  return words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('')
}

function toSnakeCase(text: string): string {
  return toWords(text).join('_').toLowerCase()
}

function toConstantCase(text: string): string {
  return toWords(text).join('_').toUpperCase()
}

function toKebabCase(text: string): string {
  return toWords(text).join('-').toLowerCase()
}

function toDotCase(text: string): string {
  return toWords(text).join('.').toLowerCase()
}

function toPathCase(text: string): string {
  return toWords(text).join('/').toLowerCase()
}

function toAlternatingCase(text: string): string {
  let idx = 0
  return text
    .split('')
    .map(c => {
      if (/[a-zA-Z]/.test(c)) {
        const result = idx % 2 === 0 ? c.toLowerCase() : c.toUpperCase()
        idx++
        return result
      }
      return c
    })
    .join('')
}

function toReverse(text: string): string {
  return text.split('').reverse().join('')
}

// --- Conversion definitions ---

interface CaseDefinition {
  key: string
  labelKey: string
  convert: (text: string) => string
}

const CASES: CaseDefinition[] = [
  { key: 'uppercase', labelKey: 'tool.uppercase', convert: toUpperCase },
  { key: 'lowercase', labelKey: 'tool.lowercase', convert: toLowerCase },
  { key: 'titleCase', labelKey: 'tool.titleCase', convert: toTitleCase },
  { key: 'sentenceCase', labelKey: 'tool.sentenceCase', convert: toSentenceCase },
  { key: 'camelCase', labelKey: 'tool.camelCase', convert: toCamelCase },
  { key: 'pascalCase', labelKey: 'tool.pascalCase', convert: toPascalCase },
  { key: 'snakeCase', labelKey: 'tool.snakeCase', convert: toSnakeCase },
  { key: 'constantCase', labelKey: 'tool.constantCase', convert: toConstantCase },
  { key: 'kebabCase', labelKey: 'tool.kebabCase', convert: toKebabCase },
  { key: 'dotCase', labelKey: 'tool.dotCase', convert: toDotCase },
  { key: 'pathCase', labelKey: 'tool.pathCase', convert: toPathCase },
  { key: 'alternatingCase', labelKey: 'tool.alternatingCase', convert: toAlternatingCase },
  { key: 'reverseText', labelKey: 'tool.reverseText', convert: toReverse },
]

// --- Component ---

export function ToolPage() {
  const { t } = useTranslation()
  const [input, setInput] = useState('')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [shareOpen, setShareOpen] = useState(false)
  const copyCountRef = useRef(0)

  const conversions = useMemo(() => {
    if (!input.trim()) return CASES.map(c => ({ ...c, result: '' }))
    return CASES.map(c => ({ ...c, result: c.convert(input) }))
  }, [input])

  const handleCopy = useCallback(
    async (result: string, key: string) => {
      if (!result) return
      try {
        await navigator.clipboard.writeText(result)
        setCopiedKey(key)
        toast.success(t('tool.copiedToClipboard'))
        setTimeout(() => setCopiedKey(null), 1500)

        copyCountRef.current++
        if (copyCountRef.current === 1 && !isShareDismissed()) {
          setTimeout(() => setShareOpen(true), 600)
        }
      } catch {
        toast.error(t('tool.copyFailed'))
      }
    },
    [t]
  )

  return (
    <div className="space-y-8">
      <PageHeader />

      <div className="mx-auto max-w-5xl px-4">
        {/* Input area */}
        <div className="mb-8">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={t('tool.placeholder')}
            rows={5}
            className="w-full resize-y rounded-xl border border-border bg-card px-4 py-3 text-base text-foreground shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            dir="ltr"
          />
        </div>

        {/* Conversion grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {conversions.map(c => (
            <button
              key={c.key}
              type="button"
              onClick={() => handleCopy(c.result, c.key)}
              disabled={!c.result}
              className="group relative flex flex-col items-start rounded-xl border border-border bg-card p-4 text-left shadow-sm transition-all hover:border-orange-400 hover:shadow-md disabled:cursor-default disabled:opacity-50 disabled:hover:border-border disabled:hover:shadow-sm"
            >
              {/* Header row */}
              <div className="mb-2 flex w-full items-center justify-between">
                <span className="font-semibold text-sm text-muted-foreground">
                  {t(c.labelKey)}
                </span>
                <span className="flex size-6 items-center justify-center rounded text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                  {copiedKey === c.key ? (
                    <Check className="size-4 text-green-500" aria-hidden />
                  ) : (
                    <Copy className="size-4" aria-hidden />
                  )}
                </span>
              </div>

              {/* Preview */}
              <p
                dir="ltr"
                className="line-clamp-3 min-h-[3rem] w-full break-all font-mono text-sm text-foreground"
              >
                {c.result || '\u00A0'}
              </p>
            </button>
          ))}
        </div>
      </div>

      <ShareModal open={shareOpen} onOpenChange={setShareOpen} showDismissOption />
    </div>
  )
}
