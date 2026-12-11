function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function inlineFormat(raw: string): string {
  let s = escapeHtml(raw)
  s = s.replace(/\$\\rightarrow\$/g, '→')
  s = s.replace(/\$>3\$/g, '>3').replace(/\$>5\$–\$7\$/g, '>5–7')
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>')
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>')
  return s
}

export function markdownToHtml(md: string): string {
  const lines = md.replace(/\r\n/g, '\n').split('\n')
  const html: string[] = []
  let inList = false
  let inSection = false

  const closeList = () => {
    if (inList) {
      html.push('</ul>')
      inList = false
    }
  }

  const closeSection = () => {
    closeList()
    if (inSection) {
      html.push('</details>')
      inSection = false
    }
  }

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) {
      closeList()
      continue
    }
    if (trimmed.startsWith('# ')) {
      closeList()
      html.push(`<h1>${inlineFormat(trimmed.slice(2))}</h1>`)
    } else if (trimmed.startsWith('## ')) {
      closeSection()
      inSection = true
      html.push(`<details class="md-section" open><summary>${inlineFormat(trimmed.slice(3))}</summary>`)
    } else if (trimmed.startsWith('### ')) {
      closeList()
      html.push(`<h3>${inlineFormat(trimmed.slice(4))}</h3>`)
    } else if (trimmed.startsWith('> ')) {
      closeList()
      html.push(`<blockquote>${inlineFormat(trimmed.slice(2))}</blockquote>`)
    } else if (trimmed.startsWith('- ')) {
      if (!inList) {
        html.push('<ul>')
        inList = true
      }
      html.push(`<li>${inlineFormat(trimmed.slice(2))}</li>`)
    } else {
      closeList()
      html.push(`<p>${inlineFormat(trimmed)}</p>`)
    }
  }

  closeSection()
  return html.join('\n')
}
