import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Markdown } from './Markdown'

describe('Curious lines', () => {
  it('turn into their own box, with the question and no quote', () => {
    const html = renderToStaticMarkup(
      <Markdown text={'> **Curious:** Can a person on a laptop wear a role too?'} />,
    )
    expect(html).toContain('class="curious"')
    expect(html).toContain('<p>Can a person on a laptop wear a role too?</p>')
    expect(html).not.toContain('<blockquote')
  })

  it('leave every other quote alone', () => {
    const html = renderToStaticMarkup(<Markdown text={'> **Note:** something else'} />)
    expect(html).toContain('<blockquote')
    expect(html).not.toContain('class="curious"')
  })
})
