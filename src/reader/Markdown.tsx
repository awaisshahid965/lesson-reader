import { createContext, useContext, useState, type ReactNode } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ElementContent, Element } from 'hast'
import { hash, keys, storage } from '../lib/storage'

function textOf(node: Element | ElementContent | undefined): string {
  if (!node) return ''
  if (node.type === 'text') return node.value
  if ('children' in node) return node.children.map(textOf).join('')
  return ''
}

/** Copies text to the clipboard, and says so for a moment. */
function useCopy(text: string) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1200)
    } catch {
      // Clipboard can be blocked; the text is still there to select by hand.
    }
  }
  return { copied, copy }
}

function CodeBlock({ text, children }: { text: string; children: ReactNode }) {
  const { copied, copy } = useCopy(text.replace(/\n$/, ''))
  return (
    <div className="code-block">
      <pre>{children}</pre>
      <button type="button" className="copy-button" onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  )
}

/** The question in a `> **Curious:** …` line, or null for any other quote (CLAUDE.md §2.8). */
function curiousQuestion(node: Element | undefined): string | null {
  const paragraph = node?.children.find(
    (child): child is Element => child.type === 'element' && child.tagName === 'p',
  )
  const label = paragraph?.children[0]
  if (!paragraph || label?.type !== 'element' || label.tagName !== 'strong') return null
  if (textOf(label).trim() !== 'Curious:') return null
  return textOf(paragraph).slice(textOf(label).length).trim()
}

/** A question the lesson leaves for the reader. Never answered in the book, so it must never look
 *  like the guess before a reveal, which the next card answers. */
function Curious({ question }: { question: string }) {
  const { copied, copy } = useCopy(question)
  return (
    <aside className="curious">
      <span className="curious-label">Curious</span>
      <p>{question}</p>
      <button type="button" className="copy-button" onClick={copy}>
        {copied ? 'Copied' : 'Copy question'}
      </button>
    </aside>
  )
}

/** Where a checklist stores its ticks. Present only on the rep screen. */
interface Checklist {
  lesson: string
}

const ChecklistContext = createContext<Checklist | null>(null)
const OrderedListContext = createContext(false)

function CheckItem({ id, children }: { id: string; children: ReactNode }) {
  const checklist = useContext(ChecklistContext)!
  const storageKey = keys.repStep(checklist.lesson, id)
  const [done, setDone] = useState(() => storage.get(storageKey) === '1')
  const toggle = () => {
    const value = !done
    setDone(value)
    if (value) storage.set(storageKey, '1')
    else storage.remove(storageKey)
  }
  return (
    <li className={done ? 'check-item is-done' : 'check-item'}>
      <input type="checkbox" checked={done} onChange={toggle} aria-label="Mark this step done" />
      <div className="check-body">{children}</div>
    </li>
  )
}

const components: Components = {
  pre({ node, children }) {
    return <CodeBlock text={textOf(node)}>{children}</CodeBlock>
  },
  blockquote({ node, children, ...rest }) {
    const question = curiousQuestion(node)
    if (question === null) return <blockquote {...rest}>{children}</blockquote>
    return <Curious question={question} />
  },
  ol({ node: _node, children, ...rest }) {
    return (
      <OrderedListContext.Provider value={true}>
        <ol {...rest}>{children}</ol>
      </OrderedListContext.Provider>
    )
  },
  ul({ node: _node, children, ...rest }) {
    return (
      <OrderedListContext.Provider value={false}>
        <ul {...rest}>{children}</ul>
      </OrderedListContext.Provider>
    )
  },
  li: function ListItem({ node, children, ...rest }) {
    const checklist = useContext(ChecklistContext)
    const ordered = useContext(OrderedListContext)
    if (checklist && ordered) return <CheckItem id={hash(textOf(node))}>{children}</CheckItem>
    return <li {...rest}>{children}</li>
  },
  p({ node, children, ...rest }) {
    const first = node?.children[0]
    const isDoneWhen = first?.type === 'element' && first.tagName === 'strong' && textOf(first).startsWith('Done when')
    return (
      <p className={isDoneWhen ? 'done-when' : undefined} {...rest}>
        {children}
      </p>
    )
  },
  a({ node: _node, href, children, ...rest }) {
    const external = href?.startsWith('http')
    return (
      <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} {...rest}>
        {children}
      </a>
    )
  },
}

export function Markdown({ text, checklist }: { text: string; checklist?: Checklist }) {
  return (
    <ChecklistContext.Provider value={checklist ?? null}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </ChecklistContext.Provider>
  )
}
