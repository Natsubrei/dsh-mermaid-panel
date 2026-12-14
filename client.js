window.__ModuleLoader__.load({
  id: "dsh-mermaid-panel",
  factory(require) {
    const module = { exports: {} };
    (function (module, exports, require) {
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client.jsx
var client_exports = {};
__export(client_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(client_exports);
var import_react = require("react");
var import_react_dom = require("react-dom");

// src/diagram-source.mjs
var LOOSE_START = /^(?:sequenceDiagram|classDiagram(?:-v2)?|stateDiagram(?:-v2)?|erDiagram|journey|gantt|pie|quadrantChart|requirement(?:Diagram)?|gitGraph|C4Context|C4Container|C4Component|C4Dynamic|C4Deployment|mindmap|timeline|xychart(?:-beta)?|block(?:-beta)?|packet(?:-beta)?|kanban|architecture(?:-beta)?|sankey(?:-beta)?|radar-beta|treemap(?:-beta)?|flowchart-elk|swimlane-beta|wardley-beta|ishikawa(?:-beta)?|venn-beta|cynefin-beta|railroad(?:-ebnf|-abnf|-peg)?-beta)\b/;
var FLOW_START = /^(?:graph|flowchart)\s+(?:TB|TD|BT|RL|LR)\b/;
function lineAt(source, start) {
  const end = source.indexOf("\n", start);
  if (end === -1) return { text: source.slice(start), next: source.length };
  return { text: source.slice(start, end), next: end + 1 };
}
function declarationLine(source) {
  let start = 0;
  const first = lineAt(source, 0);
  if (first.text.trim() === "---") {
    let at = first.next;
    while (at < source.length) {
      const line = lineAt(source, at);
      if (line.text.trim() === "---") {
        start = line.next;
        break;
      }
      at = line.next;
    }
  }
  while (start < source.length) {
    const line = lineAt(source, start);
    const text = line.text.trim();
    if (text !== "" && !text.startsWith("%%")) return text;
    start = line.next;
  }
  return "";
}
function isDiagramSource(source) {
  const line = declarationLine(source);
  return line !== "" && (FLOW_START.test(line) || LOOSE_START.test(line));
}
function assignKeys(entries) {
  const seen = /* @__PURE__ */ new Map();
  return entries.map((entry) => {
    const owner = entry.owner ?? "";
    const index = seen.get(owner) ?? 0;
    seen.set(owner, index + 1);
    return { key: `${owner}#${index}`, source: entry.source };
  });
}
function sameScan(prev, next) {
  if (prev.mounted !== next.mounted || prev.blocks.length !== next.blocks.length) return false;
  for (let i = 0; i < prev.blocks.length; i++) {
    if (prev.blocks[i].key !== next.blocks[i].key) return false;
    if (prev.blocks[i].source !== next.blocks[i].source) return false;
  }
  return true;
}

// src/render-policy.mjs
function keptDiagram(previous, source) {
  if (previous === void 0) return void 0;
  if (source.startsWith(previous.source) && source.length > previous.source.length) return previous;
  return void 0;
}
function createRenderQueue() {
  let tail = Promise.resolve();
  return function enqueue(job) {
    const run = tail.then(job);
    tail = run.then(() => {
    }, () => {
    });
    return run;
  };
}

// src/scan-scope.mjs
function scanWorthy(records, scroll) {
  if (scroll === null) return true;
  for (const record of records) {
    if (scroll.contains(record.target)) return true;
    if (listContainsScroll(record.addedNodes, scroll)) return true;
    if (listContainsScroll(record.removedNodes, scroll)) return true;
  }
  return false;
}
function listContainsScroll(nodes, scroll) {
  for (const node of nodes) {
    if (node === scroll) return true;
    if (typeof node.contains === "function" && node.contains(scroll)) return true;
  }
  return false;
}

// src/viewport.mjs
var MIN_SCALE = 0.2;
var MAX_SCALE = 12;
var VIEWER_PAD = 32;
var VIEWER_TOP = 52;
var VIEWER_BOTTOM = 24;
var LINE_PX = 16;
function fitScale(viewWidth, viewHeight, svgWidth, svgHeight) {
  const width = Math.max(80, viewWidth - VIEWER_PAD * 2);
  const height = Math.max(80, viewHeight - VIEWER_TOP - VIEWER_BOTTOM);
  if (!(svgWidth > 0) || !(svgHeight > 0)) return 1;
  return Math.min(1, width / svgWidth, height / svgHeight);
}
function wheelFactor(deltaY, deltaMode = 0, viewportHeight = 0) {
  const pixels = deltaMode === 1 ? deltaY * LINE_PX : deltaMode === 2 ? deltaY * viewportHeight : deltaY;
  const factor = Math.exp(-pixels * 16e-4);
  return Math.min(2, Math.max(0.5, factor));
}
function zoomAround(view, factor, x, y, min, max) {
  const scale = Math.min(max, Math.max(min, view.scale * factor));
  if (scale === view.scale) return view;
  const ratio = scale / view.scale;
  return { scale, x: x - (x - view.x) * ratio, y: y - (y - view.y) * ratio };
}

// src/client.jsx
var import_jsx_runtime = require("react/jsx-runtime");
var TAB_ID = "dsh-mermaid/mermaid";
var TAB_KIND = "mermaid";
var NS = "mermaid";
var DARK_ATTRIBUTE = "data-ds-dark-theme";
var STYLE_ID = "dsh-mermaid-style";
var SCROLL_SELECTOR = "[data-conversation-scroll]";
var CARD_SELECTOR = ".md-code-block";
var CONTENT_SELECTOR = "[data-code-block-content]";
var OWNER_SELECTOR = "[data-chat-node-key]";
var PANE_SELECTOR = ".dsh-mermaid-pane";
var SCAN_DELAY = 240;
var en = {
  title: "Mermaid",
  description: "Diagrams from this conversation",
  idle: "This conversation has no Mermaid diagrams",
  absent: "Open a conversation to see its diagrams",
  failed: "This diagram could not be rendered",
  source: "Source",
  diagram: "Diagram",
  copy: "Copy",
  copied: "Copied",
  count: "{count} diagrams",
  zoom: "Enlarge",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Fit",
  close: "Close"
};
var zh = {
  title: "Mermaid",
  description: "\u672C\u5BF9\u8BDD\u4E2D\u7684\u56FE\u8868",
  idle: "\u8FD9\u4E2A\u5BF9\u8BDD\u91CC\u8FD8\u6CA1\u6709 Mermaid \u56FE\u8868",
  absent: "\u6253\u5F00\u4E00\u4E2A\u5BF9\u8BDD\u4EE5\u67E5\u770B\u5176\u4E2D\u7684\u56FE\u8868",
  failed: "\u6B64\u56FE\u8868\u65E0\u6CD5\u6E32\u67D3",
  source: "\u6E90\u7801",
  diagram: "\u56FE\u8868",
  copy: "\u590D\u5236",
  copied: "\u590D\u5236\u6210\u529F",
  count: "{count} \u4E2A\u56FE\u8868",
  zoom: "\u653E\u5927",
  zoomIn: "\u653E\u5927",
  zoomOut: "\u7F29\u5C0F",
  fit: "\u9002\u5E94",
  close: "\u5173\u95ED"
};
var CSS = `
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
`;
function collectSources() {
  const scroll = document.querySelector(SCROLL_SELECTOR);
  if (scroll === null) return { blocks: [], mounted: false };
  const entries = [];
  for (const card of scroll.querySelectorAll(CARD_SELECTOR)) {
    const source = card.querySelector(CONTENT_SELECTOR)?.querySelector("pre")?.textContent ?? "";
    if (!isDiagramSource(source)) continue;
    const owner = card.closest(OWNER_SELECTOR)?.getAttribute("data-chat-node-key") ?? "";
    entries.push({ owner, source });
  }
  return { blocks: assignKeys(entries), mounted: true };
}
function useDiagramSources(active) {
  const [state, setState] = (0, import_react.useState)({ blocks: [], mounted: false });
  (0, import_react.useEffect)(() => {
    if (!active) return void 0;
    let timer = 0;
    const scan = () => {
      const next = collectSources();
      setState((prev) => sameScan(prev, next) ? prev : next);
    };
    const observer = new MutationObserver((records) => {
      if (!scanWorthy(records, document.querySelector(SCROLL_SELECTOR))) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(scan, SCAN_DELAY);
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    scan();
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [active]);
  return state;
}
var darkCurrent;
var darkListeners = /* @__PURE__ */ new Set();
var darkObserver;
function currentDark() {
  return document.body.hasAttribute(DARK_ATTRIBUTE);
}
function subscribeDark(onChange) {
  darkListeners.add(onChange);
  if (darkObserver === void 0) {
    darkCurrent = currentDark();
    darkObserver = new MutationObserver(() => {
      const next = currentDark();
      if (next === darkCurrent) return;
      darkCurrent = next;
      for (const listener of darkListeners) listener();
    });
    darkObserver.observe(document.body, { attributes: true, attributeFilter: [DARK_ATTRIBUTE] });
  }
  return () => {
    darkListeners.delete(onChange);
    if (darkListeners.size === 0 && darkObserver !== void 0) {
      darkObserver.disconnect();
      darkObserver = void 0;
    }
  };
}
var renderSequence = 0;
var enqueueRender = createRenderQueue();
function renderSvg(mermaid, source, dark) {
  return enqueueRender(async () => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      suppressErrorRendering: true,
      theme: dark ? "dark" : "default",
      fontFamily: getComputedStyle(document.body).fontFamily
    });
    renderSequence += 1;
    const { svg } = await mermaid.render(`dsh-mermaid-${renderSequence}`, source);
    return svg;
  });
}
function copyText(text) {
  const clipboard = navigator.clipboard;
  if (clipboard !== void 0 && typeof clipboard.writeText === "function") {
    return clipboard.writeText(text).then(() => true, () => legacyCopy(text));
  }
  return Promise.resolve(legacyCopy(text));
}
function legacyCopy(text) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.append(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}
function useWheelZoom(ref, onZoom) {
  (0, import_react.useEffect)(() => {
    const element = ref.current;
    if (element === null) return void 0;
    const onWheel = (event) => {
      event.preventDefault();
      const box = element.getBoundingClientRect();
      onZoom(wheelFactor(event.deltaY, event.deltaMode, box.height), event.clientX - box.left, event.clientY - box.top);
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      element.removeEventListener("wheel", onWheel);
    };
  }, [ref, onZoom]);
}
function useDragPan(onPan) {
  const drag = (0, import_react.useRef)(null);
  const [dragging, setDragging] = (0, import_react.useState)(false);
  return {
    dragging,
    handlers: {
      onPointerDown(event) {
        if (event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture?.(event.pointerId);
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        setDragging(true);
      },
      onPointerMove(event) {
        const state = drag.current;
        if (state === null || state.id !== event.pointerId) return;
        const dx = event.clientX - state.x;
        const dy = event.clientY - state.y;
        state.x = event.clientX;
        state.y = event.clientY;
        onPan(dx, dy);
      },
      onPointerUp(event) {
        if (drag.current?.id !== event.pointerId) return;
        drag.current = null;
        setDragging(false);
      }
    }
  };
}
function naturalSize(svg) {
  const box = svg.viewBox?.baseVal;
  if (box !== void 0 && box.width > 0 && box.height > 0) return { width: box.width, height: box.height };
  const rect = svg.getBoundingClientRect();
  return { width: rect.width > 0 ? rect.width : 640, height: rect.height > 0 ? rect.height : 480 };
}
function DiagramViewer({ svg, t, onClose }) {
  const rootRef = (0, import_react.useRef)(null);
  const stageRef = (0, import_react.useRef)(null);
  const canvasRef = (0, import_react.useRef)(null);
  const closeRef = (0, import_react.useRef)(null);
  const restoreRef = (0, import_react.useRef)(null);
  const fitted = (0, import_react.useRef)(1);
  const userAdjusted = (0, import_react.useRef)(false);
  const [view, setView] = (0, import_react.useState)({ scale: 1, x: 0, y: 0 });
  const fit = (0, import_react.useCallback)(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (stage === null || canvas === null) return;
    const inner = canvas.querySelector("svg");
    if (inner === null) return;
    const size = naturalSize(inner);
    inner.setAttribute("width", String(size.width));
    inner.setAttribute("height", String(size.height));
    const box = stage.getBoundingClientRect();
    const scale = fitScale(box.width, box.height, size.width, size.height);
    const height = Math.max(80, box.height - VIEWER_TOP - VIEWER_BOTTOM);
    fitted.current = scale;
    userAdjusted.current = false;
    setView({
      scale,
      x: (box.width - size.width * scale) / 2,
      y: VIEWER_TOP + (height - size.height * scale) / 2
    });
  }, []);
  const zoomAt = (0, import_react.useCallback)((factor, x, y) => {
    userAdjusted.current = true;
    setView((current) => zoomAround(current, factor, x, y, Math.min(MIN_SCALE, fitted.current), MAX_SCALE));
  }, []);
  const zoomFromCenter = (0, import_react.useCallback)((factor) => {
    const stage = stageRef.current;
    if (stage === null) return;
    const box = stage.getBoundingClientRect();
    zoomAt(factor, box.width / 2, box.height / 2);
  }, [zoomAt]);
  (0, import_react.useEffect)(() => {
    if (!userAdjusted.current) fit();
  }, [fit, svg]);
  (0, import_react.useEffect)(() => {
    const stage = stageRef.current;
    if (stage === null || typeof ResizeObserver !== "function") return void 0;
    const observer = new ResizeObserver(() => {
      if (userAdjusted.current) return;
      fit();
    });
    observer.observe(stage);
    return () => {
      observer.disconnect();
    };
  }, [fit]);
  (0, import_react.useEffect)(() => {
    restoreRef.current = document.activeElement;
    const root = rootRef.current;
    if (root === null) return void 0;
    const isolated = [];
    for (const child of document.body.children) {
      if (child === root || child.tagName === "SCRIPT" || child.tagName === "STYLE" || child.hasAttribute("inert")) continue;
      child.setAttribute("inert", "");
      isolated.push(child);
    }
    const page = document.documentElement;
    const bodyOverflow = document.body.style.overflow;
    const pageOverflow = page.style.overflow;
    document.body.style.overflow = "hidden";
    page.style.overflow = "hidden";
    return () => {
      for (const child of isolated) child.removeAttribute("inert");
      document.body.style.overflow = bodyOverflow;
      page.style.overflow = pageOverflow;
    };
  }, []);
  useWheelZoom(stageRef, zoomAt);
  const { dragging, handlers } = useDragPan((dx, dy) => {
    userAdjusted.current = true;
    setView((current) => ({ scale: current.scale, x: current.x + dx, y: current.y + dy }));
  });
  (0, import_react.useEffect)(() => {
    closeRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        zoomFromCenter(1.25);
        return;
      }
      if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        zoomFromCenter(0.8);
        return;
      }
      if (event.key === "0") {
        event.preventDefault();
        fit();
        return;
      }
      if (event.key !== "Tab") return;
      const buttons = rootRef.current?.querySelectorAll("button");
      if (buttons === void 0 || buttons.length === 0) return;
      const edge = event.shiftKey ? buttons[0] : buttons[buttons.length - 1];
      if (document.activeElement !== edge) return;
      event.preventDefault();
      (event.shiftKey ? buttons[buttons.length - 1] : buttons[0]).focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      restoreRef.current?.focus?.();
    };
  }, [fit, onClose, zoomFromCenter]);
  return (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-mermaid-viewer", ref: rootRef, role: "dialog", "aria-modal": "true", "aria-label": t("diagram"), "data-mermaid-viewer": "", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-mermaid-viewer-bar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-mermaid-viewer-pct", children: [
          Math.round(view.scale * 100),
          "%"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-mermaid-viewer-actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-mermaid-button", title: t("zoomOut"), "aria-label": t("zoomOut"), onClick: () => {
            zoomFromCenter(0.8);
          }, children: "\u2212" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-mermaid-button", title: t("zoomIn"), "aria-label": t("zoomIn"), onClick: () => {
            zoomFromCenter(1.25);
          }, children: "+" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-mermaid-button", onClick: fit, children: t("fit") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-mermaid-button", ref: closeRef, onClick: onClose, children: t("close") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "div",
        {
          className: "dsh-mermaid-viewer-stage",
          ref: stageRef,
          "data-dragging": dragging ? "" : void 0,
          ...handlers,
          onPointerCancel: handlers.onPointerUp,
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "div",
            {
              className: "dsh-mermaid-viewer-canvas",
              ref: canvasRef,
              style: { transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})` },
              dangerouslySetInnerHTML: { __html: svg }
            }
          )
        }
      )
    ] }),
    document.body
  );
}
function DiagramPreview({ svg, t, onOpen }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "button",
    {
      type: "button",
      className: "dsh-mermaid-static",
      title: t("zoom"),
      "aria-label": t("zoom"),
      onClick: onOpen,
      dangerouslySetInnerHTML: { __html: svg }
    }
  );
}
function useNearView(ref) {
  const [near, setNear] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    const element = ref.current;
    if (element === null) return void 0;
    if (typeof IntersectionObserver !== "function") {
      setNear(true);
      return void 0;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setNear(true);
      observer.disconnect();
    }, { root: element.closest(PANE_SELECTOR), rootMargin: "100% 0px" });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [ref]);
  return near;
}
function DiagramCard({ source, loadMermaid, t }) {
  const dark = (0, import_react.useSyncExternalStore)(subscribeDark, currentDark, currentDark);
  const cardRef = (0, import_react.useRef)(null);
  const near = useNearView(cardRef);
  const [drawn, setDrawn] = (0, import_react.useState)(void 0);
  const [failed, setFailed] = (0, import_react.useState)(false);
  const [showSource, setShowSource] = (0, import_react.useState)(false);
  const [copied, setCopied] = (0, import_react.useState)(false);
  const [expanded, setExpanded] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    if (!near) return void 0;
    let cancelled = false;
    void (async () => {
      try {
        const mermaid = await loadMermaid();
        const svg = await renderSvg(mermaid, source, dark);
        if (cancelled) return;
        setDrawn({ svg, source });
        setFailed(false);
      } catch {
        if (cancelled) return;
        setDrawn((previous) => keptDiagram(previous, source));
        setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dark, near, source, loadMermaid]);
  const onCopy = (0, import_react.useCallback)(() => {
    void copyText(source).then((ok) => {
      if (!ok) return;
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 1e3);
    });
  }, [source]);
  const text = source.endsWith("\n") ? source.slice(0, -1) : source;
  const showDiagram = drawn !== void 0 && !showSource;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-mermaid-card", "data-mermaid-card": "", ref: cardRef, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-mermaid-card-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-mermaid-label", children: t("title") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-mermaid-actions", children: [
        showDiagram && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-mermaid-button", onClick: () => {
          setExpanded(true);
        }, children: t("zoom") }),
        drawn !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-mermaid-button", onClick: () => {
          setShowSource((value) => !value);
        }, children: showSource ? t("diagram") : t("source") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-mermaid-button", onClick: onCopy, children: copied ? t("copied") : t("copy") })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-mermaid-body", children: showDiagram ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiagramPreview, { svg: drawn.svg, t, onOpen: () => {
      setExpanded(true);
    } }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dsh-mermaid-note", children: t("failed") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", { className: "dsh-mermaid-source", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: text }) })
    ] }) }),
    expanded && showDiagram && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiagramViewer, { svg: drawn.svg, t, onClose: () => {
      setExpanded(false);
    } })
  ] });
}
function MermaidPane({ t, useTabInfo, loadMermaid }) {
  const info = useTabInfo();
  const { blocks, mounted } = useDiagramSources(info.tab.visible);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-mermaid-pane", "data-mermaid-pane": "", children: blocks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-mermaid-empty", "data-mermaid-empty": mounted ? "idle" : "absent", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MermaidGlyph, { size: 48, className: "dsh-mermaid-empty-mark" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: mounted ? t("idle") : t("absent") })
  ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    blocks.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-mermaid-count", children: t("count", { count: blocks.length }) }),
    blocks.map((block) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiagramCard, { source: block.source, loadMermaid, t }, block.key))
  ] }) });
}
function MermaidGlyph({ size = 36, className }) {
  const id = (0, import_react.useId)().replace(/[^A-Za-z0-9]/g, "");
  const top = `dsh-mermaid-${id}-top`;
  const bottom = `dsh-mermaid-${id}-bottom`;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: size, height: size, className, viewBox: "0 0 36 36", fill: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: top, x1: "18", y1: "6.5", x2: "18", y2: "13.5", gradientUnits: "userSpaceOnUse", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { stopColor: "#69B9FF" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#324DE2" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: bottom, x1: "18", y1: "22.5", x2: "18", y2: "29.5", gradientUnits: "userSpaceOnUse", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { stopColor: "#C9BCFF" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: "#7A5CF2" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "path",
      {
        d: "M18 13.5V18M18 18H11V22.5M18 18H25V22.5",
        stroke: "#658EFF",
        strokeWidth: "2.4",
        strokeLinecap: "round",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "13", y: "6.5", width: "10", height: "7", rx: "2.4", fill: `url(#${top})`, fillOpacity: "0.9" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "6", y: "22.5", width: "10", height: "7", rx: "2.4", fill: `url(#${bottom})`, fillOpacity: "0.85" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "20", y: "22.5", width: "10", height: "7", rx: "2.4", fill: `url(#${bottom})`, fillOpacity: "0.85" })
  ] });
}
function installStyles() {
  if (document.getElementById(STYLE_ID) !== null) return () => {
  };
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.append(style);
  return () => {
    style.remove();
  };
}
var inject = ["slots", "locale", "sidebarRightTabs"];
function apply(ctx, require2) {
  const t = ctx.locale.bind(NS);
  let engine;
  const loadMermaid = () => {
    engine ??= require2.async("./client.mermaid.js").then((module2) => module2.default).catch((error) => {
      engine = void 0;
      throw error;
    });
    return engine;
  };
  ctx.effect(() => ctx.locale.register(NS, { en, zh }), "dsh-mermaid: dictionaries");
  ctx.effect(installStyles, "dsh-mermaid: styles");
  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: TAB_ID,
    kind: TAB_KIND,
    priority: "extension",
    title: () => t("title"),
    guide: [{ id: "mermaid", order: 20, title: () => t("title"), description: () => t("description"), icon: MermaidGlyph }]
  }), "dsh-mermaid: page type");
  ctx.effect(() => ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
    name: "sidebar.right.pane.tab",
    key: TAB_ID,
    locale: NS,
    inject: () => ({ loadMermaid })
  }, MermaidPane)), "dsh-mermaid: page body");
}

    })(module, module.exports, require);
    const plugin = module.exports;
    return { inject: plugin.inject, apply: (ctx) => plugin.apply(ctx, require) };
  },
});
