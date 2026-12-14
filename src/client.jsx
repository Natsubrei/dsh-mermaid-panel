/**
 * Mermaid diagrams in the right Sidebar.
 *
 * This plugin owns one right-Sidebar page type and nothing else. The type
 * reaches the Sidebar through its public path: the definition into
 * `ctx.sidebarRightTabs`, the body into the keyed `sidebar.right.pane.tab`
 * seat under the definition's `id`, and a guide capsule so the empty Sidebar
 * offers the page as a door.
 *
 * The page reads the conversation it is showing without touching it: it scans
 * the rendered Markdown code cards for sources that start with a Mermaid
 * keyword, and renders them as diagrams inside its own React tree. The chat's
 * code block stays exactly as authored, so copying the source, quoting it, or
 * letting the model read it back still works; a change to the chat's DOM costs
 * this page its input, never the transcript.
 *
 * The engine is a separate loader chunk requested on first diagram, so a page
 * opened on a transcript without diagrams never downloads it.
 */
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { assignKeys, isDiagramSource, sameScan } from './diagram-source.mjs'
import { createRenderQueue, keptDiagram } from './render-policy.mjs'
import { scanWorthy } from './scan-scope.mjs'
import { MAX_SCALE, MIN_SCALE, VIEWER_BOTTOM, VIEWER_TOP, fitScale, wheelFactor, zoomAround } from './viewport.mjs'

const TAB_ID = 'dsh-mermaid/mermaid'
const TAB_KIND = 'mermaid'
const NS = 'mermaid'

const DARK_ATTRIBUTE = 'data-ds-dark-theme'
const STYLE_ID = 'dsh-mermaid-style'
const SCROLL_SELECTOR = '[data-conversation-scroll]'
const CARD_SELECTOR = '.md-code-block'
const CONTENT_SELECTOR = '[data-code-block-content]'
const OWNER_SELECTOR = '[data-chat-node-key]'
const PANE_SELECTOR = '.dsh-mermaid-pane'

/** Scan debounce: long enough to fold one streaming frame into a single pass. */
const SCAN_DELAY = 240

const en = {
  title: 'Mermaid',
  description: 'Diagrams from this conversation',
  idle: 'This conversation has no Mermaid diagrams',
  absent: 'Open a conversation to see its diagrams',
  failed: 'This diagram could not be rendered',
  source: 'Source',
  diagram: 'Diagram',
  copy: 'Copy',
  copied: 'Copied',
  count: '{count} diagrams',
  zoom: 'Enlarge',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  fit: 'Fit',
  close: 'Close',
}

const zh = {
  title: 'Mermaid',
  description: '本对话中的图表',
  idle: '这个对话里还没有 Mermaid 图表',
  absent: '打开一个对话以查看其中的图表',
  failed: '此图表无法渲染',
  source: '源码',
  diagram: '图表',
  copy: '复制',
  copied: '复制成功',
  count: '{count} 个图表',
  zoom: '放大',
  zoomIn: '放大',
  zoomOut: '缩小',
  fit: '适应',
  close: '关闭',
}

const CSS = `
.dsh-mermaid-pane {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  height: 100%;
  min-height: 0;
  padding: 12px 14px 20px;
  overflow: auto;
  overscroll-behavior: contain;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font: var(--dsw-font-markdown-base);
}
.dsh-mermaid-count {
  padding: 0 2px;
  color: var(--dsw-alias-label-tertiary);
  font: 11px/18px var(--dsw-font-family);
}
.dsh-mermaid-empty {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font: var(--dsw-font-xs-13);
  text-align: center;
}
.dsh-mermaid-empty p { margin: 0; }
.dsh-mermaid-empty-mark { opacity: 0.65; }
.dsh-mermaid-card {
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-markdown-code-block);
  overflow: hidden;
  /* Cards are flex items of a scrolling column: without this they shrink to
     share the pane's height, clipping each diagram and leaving the pane with
     nothing to scroll. */
  flex: none;
}
.dsh-mermaid-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 32px;
  padding: 0 6px 0 12px;
}
.dsh-mermaid-label {
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-tertiary);
  font: 11px/18px var(--ds-font-family-code);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-mermaid-actions { display: flex; align-items: center; gap: 2px; flex: none; }
.dsh-mermaid-button {
  height: 24px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  font: 11px/18px var(--dsw-font-family);
  cursor: pointer;
}
.dsh-mermaid-button:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-mermaid-button:focus-visible {
  outline: 1px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 1px;
}
.dsh-mermaid-body { padding: 2px 12px 14px; }
/* The card shows the diagram fitted and whole; zooming and panning belong to
   the full-screen viewer, one click away. A diagram narrower than the card
   stays centered instead of hugging the left edge. */
.dsh-mermaid-static {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: none;
  color: inherit;
  cursor: zoom-in;
}
.dsh-mermaid-static svg { display: block; max-width: 100%; height: auto; }
.dsh-mermaid-static text { user-select: none; -webkit-user-select: none; }
.dsh-mermaid-static:focus-visible {
  outline: 1px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
.dsh-mermaid-note {
  margin: 0 0 10px;
  color: var(--dsw-alias-label-tertiary);
  font: 11px/18px var(--dsw-font-family);
}
.dsh-mermaid-card pre.dsh-mermaid-source {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  background: none;
  font: var(--dsw-font-markdown-code-block);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.dsh-mermaid-card pre.dsh-mermaid-source code {
  padding: 0;
  background: none;
  font: inherit;
}
.dsh-mermaid-viewer {
  position: fixed;
  z-index: 1100;
  /* Desktop places its native caption above web content; start below it like
     the host's full-window overlays so the viewer's controls stay reachable. */
  inset: var(--dsh-frame-chrome-top, 0px) 0 0;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 92%, transparent);
}
.dsh-mermaid-viewer-bar {
  position: absolute;
  z-index: 1;
  top: 0;
  right: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  color: var(--dsw-alias-label-secondary);
  font: 11px/18px var(--dsw-font-family);
}
.dsh-mermaid-viewer-pct { font-variant-numeric: tabular-nums; }
.dsh-mermaid-viewer-actions { display: flex; align-items: center; gap: 2px; }
.dsh-mermaid-viewer .dsh-mermaid-button { height: 28px; padding: 0 10px; font-size: 12px; }
.dsh-mermaid-viewer-stage {
  position: absolute;
  inset: 0;
  overflow: hidden;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.dsh-mermaid-viewer-stage[data-dragging] { cursor: grabbing; }
.dsh-mermaid-viewer-canvas { position: absolute; top: 0; left: 0; transform-origin: 0 0; will-change: transform; }
.dsh-mermaid-viewer-canvas svg { display: block; max-width: none !important; height: auto; }
.dsh-mermaid-viewer-canvas text { user-select: none; -webkit-user-select: none; }
`

/**
 * Read the Mermaid sources out of the rendered conversation.
 * @returns the sources in document order, and whether a conversation is mounted.
 */
function collectSources() {
  const scroll = document.querySelector(SCROLL_SELECTOR)
  if (scroll === null) return { blocks: [], mounted: false }
  const entries = []
  for (const card of scroll.querySelectorAll(CARD_SELECTOR)) {
    const source = card.querySelector(CONTENT_SELECTOR)?.querySelector('pre')?.textContent ?? ''
    if (!isDiagramSource(source)) continue
    const owner = card.closest(OWNER_SELECTOR)?.getAttribute('data-chat-node-key') ?? ''
    entries.push({ owner, source })
  }
  return { blocks: assignKeys(entries), mounted: true }
}

/**
 * Keep the page's sources in step with the conversation while it is on screen.
 *
 * The observer watches the document rather than the scroll container it finds
 * first: the conversation unmounts when another view takes the frame and comes
 * back as a new element, and a page that kept the old node would stop updating.
 * A scan re-resolves the container each time, and the debounce folds a
 * streaming frame into one pass.
 * @param active - whether this page is currently visible; an inactive page neither scans nor observes.
 * @returns the current sources and whether a conversation is mounted.
 */
function useDiagramSources(active) {
  const [state, setState] = useState({ blocks: [], mounted: false })
  useEffect(() => {
    if (!active) return undefined
    let timer = 0
    const scan = () => {
      const next = collectSources()
      setState(prev => (sameScan(prev, next) ? prev : next))
    }
    const observer = new MutationObserver((records) => {
      if (!scanWorthy(records, document.querySelector(SCROLL_SELECTOR))) return
      window.clearTimeout(timer)
      timer = window.setTimeout(scan, SCAN_DELAY)
    })
    observer.observe(document.body, { childList: true, characterData: true, subtree: true })
    scan()
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [active])
  return state
}

let darkCurrent
const darkListeners = new Set()
let darkObserver

function currentDark() {
  return document.body.hasAttribute(DARK_ATTRIBUTE)
}

function subscribeDark(onChange) {
  darkListeners.add(onChange)
  if (darkObserver === undefined) {
    darkCurrent = currentDark()
    darkObserver = new MutationObserver(() => {
      const next = currentDark()
      if (next === darkCurrent) return
      darkCurrent = next
      for (const listener of darkListeners) listener()
    })
    darkObserver.observe(document.body, { attributes: true, attributeFilter: [DARK_ATTRIBUTE] })
  }
  return () => {
    darkListeners.delete(onChange)
    if (darkListeners.size === 0 && darkObserver !== undefined) {
      darkObserver.disconnect()
      darkObserver = undefined
    }
  }
}

let renderSequence = 0
const enqueueRender = createRenderQueue()

/**
 * Render one diagram under the active palette. The strict security level is
 * the documented setting for source the model produced: mermaid sanitizes its
 * own output and refuses interactive handlers. Calls run one at a time: the
 * engine clears its shared diagram state on every render.
 * @param mermaid - the engine module.
 * @param source - the diagram's text.
 * @param dark - whether the page is in the dark palette.
 * @returns the rendered SVG markup.
 */
function renderSvg(mermaid, source, dark) {
  return enqueueRender(async () => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      theme: dark ? 'dark' : 'default',
      fontFamily: getComputedStyle(document.body).fontFamily,
    })
    renderSequence += 1
    const { svg } = await mermaid.render(`dsh-mermaid-${renderSequence}`, source)
    return svg
  })
}

function copyText(text) {
  const clipboard = navigator.clipboard
  if (clipboard !== undefined && typeof clipboard.writeText === 'function') {
    return clipboard.writeText(text).then(() => true, () => legacyCopy(text))
  }
  return Promise.resolve(legacyCopy(text))
}

/** Clipboard fallback for a document the Clipboard API does not serve. */
function legacyCopy(text) {
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.append(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    // The document refused the copy command; the button reports nothing copied.
    ok = false
  }
  area.remove()
  return ok
}

/**
 * Wheel zoom over one element. The listener is registered by hand because
 * React attaches wheel handlers as passive, where `preventDefault` does
 * nothing and the page would scroll behind the zoom.
 * @param ref - the element that receives the wheel.
 * @param onZoom - called with a scale factor and the pointer's position in the element.
 */
function useWheelZoom(ref, onZoom) {
  useEffect(() => {
    const element = ref.current
    if (element === null) return undefined
    const onWheel = (event) => {
      event.preventDefault()
      const box = element.getBoundingClientRect()
      // Trackpads and mice differ by two orders of magnitude in deltaY; the
      // exponential keeps one notch of either a similar change in scale.
      onZoom(wheelFactor(event.deltaY, event.deltaMode, box.height), event.clientX - box.left, event.clientY - box.top)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => { element.removeEventListener('wheel', onWheel) }
  }, [ref, onZoom])
}

/**
 * Drag-to-pan over one element. Canceling the pointer press suppresses the
 * compatibility mouse events that anchor a text selection, so a drag never
 * selects the labels it passes over.
 * @param onPan - called with the pointer's movement since the last event.
 * @returns whether a drag is in progress, and the handlers that drive it.
 */
function useDragPan(onPan) {
  const drag = useRef(null)
  const [dragging, setDragging] = useState(false)
  return {
    dragging,
    handlers: {
      onPointerDown(event) {
        if (event.button !== 0) return
        event.preventDefault()
        event.currentTarget.setPointerCapture?.(event.pointerId)
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
        setDragging(true)
      },
      onPointerMove(event) {
        const state = drag.current
        if (state === null || state.id !== event.pointerId) return
        const dx = event.clientX - state.x
        const dy = event.clientY - state.y
        state.x = event.clientX
        state.y = event.clientY
        onPan(dx, dy)
      },
      onPointerUp(event) {
        if (drag.current?.id !== event.pointerId) return
        drag.current = null
        setDragging(false)
      },
    },
  }
}

/**
 * The size the diagram draws itself at. Mermaid writes a viewBox on every
 * diagram, so it is the authority; the measured box is the fallback for markup
 * without one.
 * @param svg - the rendered diagram element.
 * @returns its natural width and height in CSS pixels.
 */
function naturalSize(svg) {
  const box = svg.viewBox?.baseVal
  if (box !== undefined && box.width > 0 && box.height > 0) return { width: box.width, height: box.height }
  const rect = svg.getBoundingClientRect()
  return { width: rect.width > 0 ? rect.width : 640, height: rect.height > 0 ? rect.height : 480 }
}

/**
 * Full-screen view of one diagram: wheel or buttons to zoom around the pointer,
 * drag to pan, and the keyboard's own ways out. The stage is a portal on
 * `document.body` so the pane's scroll container cannot clip it, and the
 * transform is applied to a wrapper whose origin is the diagram's top-left
 * corner, which keeps pointer-anchored zoom to one multiplication. The page
 * behind the dialog is inert and cannot scroll while it is open.
 * @param props - the rendered SVG markup, localized copy, and the close handler.
 * @returns the overlay.
 */
function DiagramViewer({ svg, t, onClose }) {
  const rootRef = useRef(null)
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const closeRef = useRef(null)
  const restoreRef = useRef(null)
  const fitted = useRef(1)
  const userAdjusted = useRef(false)
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 })

  const fit = useCallback(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (stage === null || canvas === null) return
    const inner = canvas.querySelector('svg')
    if (inner === null) return
    const size = naturalSize(inner)
    inner.setAttribute('width', String(size.width))
    inner.setAttribute('height', String(size.height))
    const box = stage.getBoundingClientRect()
    const scale = fitScale(box.width, box.height, size.width, size.height)
    const height = Math.max(80, box.height - VIEWER_TOP - VIEWER_BOTTOM)
    fitted.current = scale
    userAdjusted.current = false
    setView({
      scale,
      x: (box.width - size.width * scale) / 2,
      y: VIEWER_TOP + (height - size.height * scale) / 2,
    })
  }, [])

  const zoomAt = useCallback((factor, x, y) => {
    userAdjusted.current = true
    setView(current => zoomAround(current, factor, x, y, Math.min(MIN_SCALE, fitted.current), MAX_SCALE))
  }, [])

  const zoomFromCenter = useCallback((factor) => {
    const stage = stageRef.current
    if (stage === null) return
    const box = stage.getBoundingClientRect()
    zoomAt(factor, box.width / 2, box.height / 2)
  }, [zoomAt])

  useEffect(() => {
    if (!userAdjusted.current) fit()
  }, [fit, svg])

  useEffect(() => {
    const stage = stageRef.current
    if (stage === null || typeof ResizeObserver !== 'function') return undefined
    const observer = new ResizeObserver(() => {
      if (userAdjusted.current) return
      fit()
    })
    observer.observe(stage)
    return () => { observer.disconnect() }
  }, [fit])

  useEffect(() => {
    restoreRef.current = document.activeElement
    const root = rootRef.current
    if (root === null) return undefined
    const isolated = []
    for (const child of document.body.children) {
      if (child === root || child.tagName === 'SCRIPT' || child.tagName === 'STYLE' || child.hasAttribute('inert')) continue
      child.setAttribute('inert', '')
      isolated.push(child)
    }
    const page = document.documentElement
    const bodyOverflow = document.body.style.overflow
    const pageOverflow = page.style.overflow
    document.body.style.overflow = 'hidden'
    page.style.overflow = 'hidden'
    return () => {
      for (const child of isolated) child.removeAttribute('inert')
      document.body.style.overflow = bodyOverflow
      page.style.overflow = pageOverflow
    }
  }, [])

  useWheelZoom(stageRef, zoomAt)

  const { dragging, handlers } = useDragPan((dx, dy) => {
    userAdjusted.current = true
    setView(current => ({ scale: current.scale, x: current.x + dx, y: current.y + dy }))
  })

  useEffect(() => {
    closeRef.current?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        zoomFromCenter(1.25)
        return
      }
      if (event.key === '-' || event.key === '_') {
        event.preventDefault()
        zoomFromCenter(0.8)
        return
      }
      if (event.key === '0') {
        event.preventDefault()
        fit()
        return
      }
      if (event.key !== 'Tab') return
      const buttons = rootRef.current?.querySelectorAll('button')
      if (buttons === undefined || buttons.length === 0) return
      const edge = event.shiftKey ? buttons[0] : buttons[buttons.length - 1]
      if (document.activeElement !== edge) return
      event.preventDefault()
      ;(event.shiftKey ? buttons[buttons.length - 1] : buttons[0]).focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      restoreRef.current?.focus?.()
    }
  }, [fit, onClose, zoomFromCenter])

  return createPortal(
    <div className="dsh-mermaid-viewer" ref={rootRef} role="dialog" aria-modal="true" aria-label={t('diagram')} data-mermaid-viewer="">
      <div className="dsh-mermaid-viewer-bar">
        <span className="dsh-mermaid-viewer-pct">{Math.round(view.scale * 100)}%</span>
        <div className="dsh-mermaid-viewer-actions">
          <button type="button" className="dsh-mermaid-button" title={t('zoomOut')} aria-label={t('zoomOut')} onClick={() => { zoomFromCenter(0.8) }}>−</button>
          <button type="button" className="dsh-mermaid-button" title={t('zoomIn')} aria-label={t('zoomIn')} onClick={() => { zoomFromCenter(1.25) }}>+</button>
          <button type="button" className="dsh-mermaid-button" onClick={fit}>{t('fit')}</button>
          <button type="button" className="dsh-mermaid-button" ref={closeRef} onClick={onClose}>{t('close')}</button>
        </div>
      </div>
      <div
        className="dsh-mermaid-viewer-stage"
        ref={stageRef}
        data-dragging={dragging ? '' : undefined}
        {...handlers}
        onPointerCancel={handlers.onPointerUp}
      >
        <div
          className="dsh-mermaid-viewer-canvas"
          ref={canvasRef}
          style={{ transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})` }}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
    </div>,
    document.body,
  )
}

/**
 * The card's view of one diagram: fitted to the card, whole and static. Zoom
 * and pan live in the full-screen viewer instead — a preview that swallowed
 * the wheel fought the page it sits in, and a fitted diagram has nothing to
 * pan to until the reader asks for more room.
 * @param props - the rendered SVG markup, localized copy, and the open handler.
 * @returns the diagram, as a button that enlarges it.
 */
function DiagramPreview({ svg, t, onOpen }) {
  return (
    <button
      type="button"
      className="dsh-mermaid-static"
      title={t('zoom')}
      aria-label={t('zoom')}
      onClick={onOpen}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

/**
 * Whether a card has approached the pane's viewport. The page renders the
 * diagrams it can show and leaves the rest as the source it already displays,
 * so opening a long conversation does not queue every render at once; a card
 * that was once near stays rendered.
 * @param ref - the card element.
 * @returns whether the card is within one pane-height of the visible area.
 */
function useNearView(ref) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (element === null) return undefined
    if (typeof IntersectionObserver !== 'function') {
      setNear(true)
      return undefined
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.isIntersecting)) return
      setNear(true)
      observer.disconnect()
    }, { root: element.closest(PANE_SELECTOR), rootMargin: '100% 0px' })
    observer.observe(element)
    return () => { observer.disconnect() }
  }, [ref])
  return near
}

/**
 * One diagram card: the rendered SVG, its authored source on demand, and copy.
 * A source that fails to parse keeps the last diagram on screen only while it
 * is a strict prefix of the new source, which is what streaming looks like;
 * any other failure shows the notice and the source instead.
 * @param props - the source, localized copy, and the lazy engine loader.
 * @returns the card.
 */
function DiagramCard({ source, loadMermaid, t }) {
  const dark = useSyncExternalStore(subscribeDark, currentDark, currentDark)
  const cardRef = useRef(null)
  const near = useNearView(cardRef)
  const [drawn, setDrawn] = useState(undefined)
  const [failed, setFailed] = useState(false)
  const [showSource, setShowSource] = useState(false)
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!near) return undefined
    let cancelled = false
    void (async () => {
      try {
        const mermaid = await loadMermaid()
        const svg = await renderSvg(mermaid, source, dark)
        if (cancelled) return
        setDrawn({ svg, source })
        setFailed(false)
      } catch {
        // A cancelled effect never reports; a streaming extension keeps the
        // diagram it grew from, and anything else drops it for the notice.
        if (cancelled) return
        setDrawn(previous => keptDiagram(previous, source))
        setFailed(true)
      }
    })()
    return () => { cancelled = true }
  }, [dark, near, source, loadMermaid])

  const onCopy = useCallback(() => {
    void copyText(source).then((ok) => {
      if (!ok) return
      setCopied(true)
      window.setTimeout(() => { setCopied(false) }, 1000)
    })
  }, [source])

  const text = source.endsWith('\n') ? source.slice(0, -1) : source
  const showDiagram = drawn !== undefined && !showSource
  return (
    <div className="dsh-mermaid-card" data-mermaid-card="" ref={cardRef}>
      <div className="dsh-mermaid-card-head">
        <span className="dsh-mermaid-label">{t('title')}</span>
        <div className="dsh-mermaid-actions">
          {showDiagram && (
            <button type="button" className="dsh-mermaid-button" onClick={() => { setExpanded(true) }}>{t('zoom')}</button>
          )}
          {drawn !== undefined && (
            <button type="button" className="dsh-mermaid-button" onClick={() => { setShowSource(value => !value) }}>
              {showSource ? t('diagram') : t('source')}
            </button>
          )}
          <button type="button" className="dsh-mermaid-button" onClick={onCopy}>
            {copied ? t('copied') : t('copy')}
          </button>
        </div>
      </div>
      <div className="dsh-mermaid-body">
        {showDiagram
          ? <DiagramPreview svg={drawn.svg} t={t} onOpen={() => { setExpanded(true) }} />
          : (
            <>
              {failed && <p className="dsh-mermaid-note">{t('failed')}</p>}
              <pre className="dsh-mermaid-source"><code>{text}</code></pre>
            </>
          )}
      </div>
      {expanded && showDiagram && <DiagramViewer svg={drawn.svg} t={t} onClose={() => { setExpanded(false) }} />}
    </div>
  )
}

/**
 * The page body: every diagram in the conversation it is showing.
 * @param props - the tab information hook, localized copy, and the engine loader.
 * @returns the diagram list, or the page's empty state.
 */
function MermaidPane({ t, useTabInfo, loadMermaid }) {
  const info = useTabInfo()
  const { blocks, mounted } = useDiagramSources(info.tab.visible)
  return (
    <div className="dsh-mermaid-pane" data-mermaid-pane="">
      {blocks.length === 0
        ? (
          <div className="dsh-mermaid-empty" data-mermaid-empty={mounted ? 'idle' : 'absent'}>
            <MermaidGlyph size={48} className="dsh-mermaid-empty-mark" />
            <p>{mounted ? t('idle') : t('absent')}</p>
          </div>
        )
        : (
          <>
            {blocks.length > 1 && <div className="dsh-mermaid-count">{t('count', { count: blocks.length })}</div>}
            {blocks.map(block => <DiagramCard key={block.key} source={block.source} loadMermaid={loadMermaid} t={t} />)}
          </>
        )}
    </div>
  )
}

/**
 * The plugin's mark: one node above two, joined in a flow. It draws on the
 * 36-unit grid the plugin artwork uses and carries its own gradients, so the
 * guide capsule and the plugin list frame it rather than the drawing framing
 * itself. Gradient ids are per-instance because the mark repeats across rows.
 * @param props - the drawn size and an optional class from the framing surface.
 */
function MermaidGlyph({ size = 36, className }) {
  const id = useId().replace(/[^A-Za-z0-9]/g, '')
  const top = `dsh-mermaid-${id}-top`
  const bottom = `dsh-mermaid-${id}-bottom`
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={top} x1="18" y1="6.5" x2="18" y2="13.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#69B9FF" />
          <stop offset="1" stopColor="#324DE2" />
        </linearGradient>
        <linearGradient id={bottom} x1="18" y1="22.5" x2="18" y2="29.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C9BCFF" />
          <stop offset="1" stopColor="#7A5CF2" />
        </linearGradient>
      </defs>
      {/* Edges first: the nodes cover where a line meets their fill. */}
      <path d="M18 13.5V18M18 18H11V22.5M18 18H25V22.5"
        stroke="#658EFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="13" y="6.5" width="10" height="7" rx="2.4" fill={`url(#${top})`} fillOpacity="0.9" />
      <rect x="6" y="22.5" width="10" height="7" rx="2.4" fill={`url(#${bottom})`} fillOpacity="0.85" />
      <rect x="20" y="22.5" width="10" height="7" rx="2.4" fill={`url(#${bottom})`} fillOpacity="0.85" />
    </svg>
  )
}

function installStyles() {
  if (document.getElementById(STYLE_ID) !== null) return () => {}
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = CSS
  document.head.append(style)
  return () => { style.remove() }
}

/** Services this page uses; the Sidebar package owns the tab registry. */
export const inject = ['slots', 'locale', 'sidebarRightTabs']

/**
 * Register the Mermaid page type, its body, and its guide capsule.
 * @param ctx - the client plugin context.
 * @param require - the module-loader require, used for the lazy engine chunk.
 */
export function apply(ctx, require) {
  const t = ctx.locale.bind(NS)
  let engine
  const loadMermaid = () => {
    engine ??= require.async('./client.mermaid.js')
      .then(module => module.default)
      .catch((error) => {
        // A rejected promise must not poison later attempts.
        engine = undefined
        throw error
      })
    return engine
  }
  ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'dsh-mermaid: dictionaries')
  ctx.effect(installStyles, 'dsh-mermaid: styles')
  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: TAB_ID,
    kind: TAB_KIND,
    priority: 'extension',
    title: () => t('title'),
    guide: [{ id: 'mermaid', order: 20, title: () => t('title'), description: () => t('description'), icon: MermaidGlyph }],
  }), 'dsh-mermaid: page type')
  ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
    name: 'sidebar.right.pane.tab',
    key: TAB_ID,
    locale: NS,
    inject: () => ({ loadMermaid }),
  }, MermaidPane)), 'dsh-mermaid: page body')
}
