import { useEffect, useRef, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import 'pdfjs-dist/web/pdf_viewer.css'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

function normalizeText(str) {
  return (str || '')
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function applyHighlightStyle(span) {
  span.setAttribute('data-sk-highlight', 'true')
  span.style.backgroundColor = 'rgba(255, 221, 74, 0.88)'
  span.style.mixBlendMode = 'multiply'
  span.style.borderBottom = '2px solid #F5A623'
  span.style.borderRadius = '2px'
}

function clearHighlights(container) {
  if (!container) return
  const outlined = container.querySelectorAll('[data-page-number]')
  for (const page of outlined) {
    page.style.outline = ''
  }
  const highlighted = container.querySelectorAll('[data-sk-highlight="true"]')
  for (const el of highlighted) {
    el.removeAttribute('data-sk-highlight')
    el.style.backgroundColor = ''
    el.style.mixBlendMode = ''
    el.style.borderBottom = ''
    el.style.borderRadius = ''
  }
}

function highlightRange(combined, spanRanges, start, end) {
  // Expand to full word boundaries so kerning-split words (e.g. "th"+"e") aren't cut in half
  let wordStart = start
  while (wordStart > 0 && combined[wordStart - 1] !== ' ') {
    wordStart -= 1
  }
  let wordEnd = end
  while (wordEnd < combined.length && combined[wordEnd] !== ' ') {
    wordEnd += 1
  }

  let firstSpan = null
  for (const item of spanRanges) {
    if (item.end > wordStart && item.start < wordEnd) {
      applyHighlightStyle(item.span)
      if (!firstSpan) firstSpan = item.span
    }
  }
  return firstSpan
}

function highlightMatchingSpans(pageEl, quote) {
  const normQuote = normalizeText(quote)
  if (!pageEl || normQuote.length < 4) return null

  const spans = Array.from(pageEl.querySelectorAll('.textLayer span'))
  if (spans.length === 0) return null

  let combined = ''
  const spanRanges = []
  for (const span of spans) {
    const text = normalizeText(span.textContent)
    if (!text) continue
    if (combined.length > 0) combined += ' '
    const start = combined.length
    combined += text
    spanRanges.push({ span, start, end: combined.length })
  }

  // 1. Try exact full-quote match
  const exactIdx = combined.indexOf(normQuote)
  if (exactIdx !== -1) {
    return highlightRange(
      combined,
      spanRanges,
      exactIdx,
      exactIdx + normQuote.length,
    )
  }

  // 2. Try matching each sentence/clause (handles "..." ellipses or minor differences)
  let firstSpan = null
  const rawSegments = (quote || '')
    .split(/\.{2,}|[.!?;]\s+/)
    .map((s) => normalizeText(s))
    .filter((s) => s.length >= 6)

  for (const seg of rawSegments) {
    const idx = combined.indexOf(seg)
    if (idx !== -1) {
      const hit = highlightRange(combined, spanRanges, idx, idx + seg.length)
      if (!firstSpan) firstSpan = hit
    }
  }
  if (firstSpan) return firstSpan

  // 3. Fallback: sliding 4-word chunks across the quote
  const words = normQuote.split(' ').filter(Boolean)
  for (let i = 0; i <= words.length - 4; i += 2) {
    const chunk = words.slice(i, i + 4).join(' ')
    const idx = combined.indexOf(chunk)
    if (idx !== -1) {
      const hit = highlightRange(combined, spanRanges, idx, idx + chunk.length)
      if (!firstSpan) firstSpan = hit
    }
  }

  return firstSpan
}

export default function PdfHighlightViewer({
  url,
  targetPage,
  highlightQuote,
  highlightKey,
}) {
  const scrollContainerRef = useRef(null)
  const pagesWrapperRef = useRef(null)
  const [numPages, setNumPages] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [renderError, setRenderError] = useState('')
  const [renderedCount, setRenderedCount] = useState(0)

  useEffect(() => {
    if (!url) return undefined
    let cancelled = false
    let pdfDoc = null

    async function renderPdf() {
      setIsLoading(true)
      setRenderError('')
      setRenderedCount(0)

      const wrapper = pagesWrapperRef.current
      if (wrapper) wrapper.innerHTML = ''

      try {
        const res = await fetch(url)
        const buffer = await res.arrayBuffer()
        if (cancelled) return

        const loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(buffer),
        })
        pdfDoc = await loadingTask.promise
        if (cancelled) return

        setNumPages(pdfDoc.numPages)
        const containerWidth = Math.max(
          320,
          (scrollContainerRef.current?.clientWidth || 620) - 40,
        )

        for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum += 1) {
          if (cancelled) return
          const page = await pdfDoc.getPage(pageNum)
          if (cancelled) return

          const baseViewport = page.getViewport({ scale: 1 })
          const scale = Math.min(1.6, containerWidth / baseViewport.width)
          const viewport = page.getViewport({ scale })
          const outputScale = window.devicePixelRatio || 1

          const pageCard = document.createElement('div')
          pageCard.setAttribute('data-page-number', String(pageNum))
          pageCard.className =
            'relative mx-auto mb-5 bg-white border border-[#d8d0bc] shadow-sm overflow-hidden'
          pageCard.style.width = `${Math.floor(viewport.width)}px`
          pageCard.style.height = `${Math.floor(viewport.height)}px`
          pageCard.style.setProperty('--scale-factor', String(scale))

          const pageBadge = document.createElement('div')
          pageBadge.className =
            'absolute top-2 right-2 z-20 px-2 py-0.5 rounded bg-[#1B1B18]/75 text-white text-[10px] font-semibold pointer-events-none'
          pageBadge.textContent = `Page ${pageNum}`
          pageCard.appendChild(pageBadge)

          const canvas = document.createElement('canvas')
          canvas.width = Math.floor(viewport.width * outputScale)
          canvas.height = Math.floor(viewport.height * outputScale)
          canvas.style.width = `${Math.floor(viewport.width)}px`
          canvas.style.height = `${Math.floor(viewport.height)}px`
          canvas.className = 'block'

          const ctx = canvas.getContext('2d')
          const transform =
            outputScale !== 1
              ? [outputScale, 0, 0, outputScale, 0, 0]
              : undefined

          pageCard.appendChild(canvas)

          const textLayerDiv = document.createElement('div')
          textLayerDiv.className = 'textLayer'
          textLayerDiv.style.opacity = '1'
          textLayerDiv.style.mixBlendMode = 'multiply'
          pageCard.appendChild(textLayerDiv)

          wrapper?.appendChild(pageCard)

          await page.render({
            canvasContext: ctx,
            transform,
            viewport,
          }).promise

          const textContent = await page.getTextContent()
          if (cancelled) return

          const textLayer = new pdfjsLib.TextLayer({
            textContentSource: textContent,
            container: textLayerDiv,
            viewport,
          })
          await textLayer.render()

          if (!cancelled) {
            setRenderedCount(pageNum)
          }
        }
      } catch (err) {
        if (!cancelled) {
          setRenderError(
            err instanceof Error ? err.message : 'Failed to render PDF.',
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    renderPdf()

    return () => {
      cancelled = true
      try {
        Promise.resolve(pdfDoc?.destroy?.()).catch(() => {})
      } catch {
        // Ignore PDF cleanup errors on unmount
      }
    }
  }, [url])

  useEffect(() => {
    const wrapper = pagesWrapperRef.current
    if (!wrapper || !targetPage || renderedCount < targetPage) return

    clearHighlights(wrapper)
    const pageEl = wrapper.querySelector(`[data-page-number="${targetPage}"]`)
    if (!pageEl) return

    pageEl.style.outline = '2px solid #F5A623'

    const firstMatchedSpan = highlightMatchingSpans(pageEl, highlightQuote)
    const scrollTarget = firstMatchedSpan || pageEl

    requestAnimationFrame(() => {
      scrollTarget.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    })
  }, [targetPage, highlightQuote, highlightKey, renderedCount])

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto bg-[#ece5d5] p-4 relative"
    >
      {isLoading && renderedCount === 0 && (
        <div className="py-12 text-center text-xs font-semibold text-[#57544a]">
          Rendering PDF pages…
        </div>
      )}

      {renderError && (
        <div className="rounded-xl border border-red-400 bg-red-50 p-4 text-xs text-red-700">
          {renderError}
        </div>
      )}

      {numPages > 0 && targetPage && (
        <div className="sticky top-0 z-30 mb-3 flex justify-center pointer-events-none">
          <span className="px-3 py-1 rounded-full bg-[#1B1B18] text-[#FFE08A] text-[11px] font-bold shadow">
            Showing Page {targetPage} of {numPages}
          </span>
        </div>
      )}

      <div ref={pagesWrapperRef} />
    </div>
  )
}
