console.log("content loaded")

const DEFAULT_SKIN = {
    fontFamily: "'Courier New', monospace",
    fontSize: "13px",
    color: "#ffffff",
    background: "rgba(0,0,0,0.6)",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: "6px",
    padding: "6px 10px",
    statusColor: "#888888",
    ppColor: "#ffffff",
}

function loadSkin(data) { return { ...DEFAULT_SKIN, ...(data || {}) } }

function buildOverlay(skin, pos) {
    const s = loadSkin(skin)

    const overlay = document.createElement("div")
    overlay.id = "pp-overlay"
    Object.assign(overlay.style, {
        position: "fixed",
        left: pos.x + "px",
        top: pos.y + "px",
        zIndex: "2147483647",
        fontFamily: s.fontFamily,
        fontSize: s.fontSize,
        color: s.statusColor,
        background: s.background,
        border: s.border,
        borderRadius: s.borderRadius,
        padding: s.padding,
        whiteSpace: "nowrap",
        width: "fit-content",
        cursor: "grab",
        userSelect: "none",
        pointerEvents: "all",
    })
    overlay.textContent = "waiting..."
    document.documentElement.appendChild(overlay)

    const corners = ["nw", "ne", "sw", "se"]
    const handles = {}
    for (const c of corners) {
        const h = document.createElement("div")
        const isN = c.includes("n")
        const isW = c.includes("w")
        Object.assign(h.style, {
            position: "fixed",
            width: "8px",
            height: "8px",
            background: "rgba(255,255,255,0.3)",
            borderRadius: "2px",
            cursor: c + "-resize",
            pointerEvents: "all",
            opacity: "0",
            transition: "opacity 0.15s",
            zIndex: "2147483647",
            display: "none",
        })
        h.dataset.corner = c
        document.documentElement.appendChild(h)
        handles[c] = h
    }

    function updateHandlePositions() {
        const r = overlay.getBoundingClientRect()
        handles["nw"].style.left = (r.left - 4) + "px"; handles["nw"].style.top = (r.top - 4) + "px"
        handles["ne"].style.left = (r.right - 4) + "px"; handles["ne"].style.top = (r.top - 4) + "px"
        handles["sw"].style.left = (r.left - 4) + "px"; handles["sw"].style.top = (r.bottom - 4) + "px"
        handles["se"].style.left = (r.right - 4) + "px"; handles["se"].style.top = (r.bottom - 4) + "px"
    }

    overlay.addEventListener("mouseenter", () => {
        updateHandlePositions()
        for (const h of Object.values(handles)) { h.style.display = "block"; h.style.opacity = "1" }
    })

    overlay.addEventListener("mouseleave", () => {
        for (const h of Object.values(handles)) { h.style.opacity = "0"; setTimeout(() => { if (h.style.opacity === "0") h.style.display = "none" }, 150) }
    })

    const menu = document.createElement("div")
    Object.assign(menu.style, {
        position: "fixed",
        background: "#111",
        border: "1px solid #333",
        borderRadius: "6px",
        padding: "4px 0",
        zIndex: "2147483647",
        display: "none",
        fontFamily: "'Courier New', monospace",
        fontSize: "12px",
        color: "#fff",
        minWidth: "140px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
        pointerEvents: "all",
    })
    document.documentElement.appendChild(menu)

    return { overlay, handles, menu, updateHandlePositions, skin: s }
}

chrome.storage.local.get(["activeSkinData", "overlayPosition"], (data) => {
    const skin = data.activeSkinData || DEFAULT_SKIN
    const pos = data.overlayPosition || { x: 16, y: 16 }
    const { overlay, handles, menu, updateHandlePositions, skin: s } = buildOverlay(skin, pos)

    let dragging = false
    let resizing = false
    let resizeCorner = null
    let startX, startY, startFontSize
    let dragOffsetX = 0
    let dragOffsetY = 0
    let currentMod = null
    let difficulties = []

    overlay.addEventListener("mousedown", e => {
        if (Object.values(handles).includes(e.target)) return
        dragging = true
        dragOffsetX = e.clientX - overlay.getBoundingClientRect().left
        dragOffsetY = e.clientY - overlay.getBoundingClientRect().top
        overlay.style.cursor = "grabbing"
        e.preventDefault()
        e.stopPropagation()
    }, true)

    for (const [corner, handle] of Object.entries(handles)) {
        handle.addEventListener("mousedown", e => {
            resizing = true
            resizeCorner = corner
            startX = e.clientX
            startY = e.clientY
            startFontSize = parseFloat(overlay.style.fontSize) || 13
            e.preventDefault()
            e.stopPropagation()
        }, true)
    }

    document.addEventListener("mousemove", e => {
        if (dragging) {
            const x = Math.max(0, Math.min(window.innerWidth - overlay.offsetWidth, e.clientX - dragOffsetX))
            const y = Math.max(0, Math.min(window.innerHeight - overlay.offsetHeight, e.clientY - dragOffsetY))
            overlay.style.left = x + "px"
            overlay.style.top = y + "px"
            updateHandlePositions()
        }
        if (resizing) {
            const dx = e.clientX - startX
            const dy = e.clientY - startY
            const delta = resizeCorner.includes("e") ? dx : resizeCorner.includes("w") ? -dx : dy
            const newSize = Math.max(9, Math.min(32, startFontSize + delta * 0.3))
            overlay.style.fontSize = newSize + "px"
            updateHandlePositions()
        }
    }, true)

    document.addEventListener("mouseup", () => {
        if (dragging) {
            dragging = false
            overlay.style.cursor = "grab"
            chrome.storage.local.set({ overlayPosition: {
                x: parseInt(overlay.style.left),
                y: parseInt(overlay.style.top),
            }})
        }
        if (resizing) {
            resizing = false
            resizeCorner = null
        }
    }, true)

    function buildMenu() {
        menu.innerHTML = ""

        const modLabel = document.createElement("div")
        modLabel.textContent = "MOD"
        Object.assign(modLabel.style, { padding: "4px 12px", color: "#555", fontSize: "10px", letterSpacing: "0.1em" })
        menu.appendChild(modLabel)

        for (const mod of ["DT", "HT"]) {
            const item = document.createElement("div")
            const active = currentMod === mod
            item.textContent = (active ? "✓ " : "   ") + mod
            Object.assign(item.style, { padding: "6px 12px", cursor: "pointer", color: active ? "#fff" : "#aaa", background: "transparent" })
            item.addEventListener("mouseenter", () => item.style.background = "#222")
            item.addEventListener("mouseleave", () => item.style.background = "transparent")
            item.addEventListener("click", () => {
                currentMod = active ? null : mod
                window.postMessage({ type: "SET_MOD", mod: currentMod }, "*")
                menu.style.display = "none"
                buildMenu()
            })
            menu.appendChild(item)
        }

        if (difficulties.length > 1) {
            const divider = document.createElement("div")
            Object.assign(divider.style, { borderTop: "1px solid #222", margin: "4px 0" })
            menu.appendChild(divider)

            const diffLabel = document.createElement("div")
            diffLabel.textContent = "DIFFICULTY"
            Object.assign(diffLabel.style, { padding: "4px 12px", color: "#555", fontSize: "10px", letterSpacing: "0.1em" })
            menu.appendChild(diffLabel)

            for (const diff of difficulties) {
                const item = document.createElement("div")
                item.textContent = "   " + diff.name
                Object.assign(item.style, { padding: "6px 12px", cursor: "pointer", color: "#aaa", background: "transparent" })
                item.addEventListener("mouseenter", () => item.style.background = "#222")
                item.addEventListener("mouseleave", () => item.style.background = "transparent")
                item.addEventListener("click", () => {
                    window.postMessage({ type: "SET_DIFF", diffId: diff.diffId }, "*")
                    menu.style.display = "none"
                })
                menu.appendChild(item)
            }
        }
    }

    buildMenu()

    overlay.addEventListener("dblclick", e => {
        e.preventDefault()
        e.stopPropagation()
        const showing = menu.style.display === "block"
        menu.style.display = showing ? "none" : "block"
        menu.style.left = e.clientX + "px"
        menu.style.top = e.clientY + "px"
    }, true)

    document.addEventListener("click", e => {
        if (!menu.contains(e.target) && e.target !== overlay) {
            menu.style.display = "none"
        }
    }, true)

    window.addEventListener("message", (event) => {
        const { type, pp, status } = event.data ?? {}

        if (type === "PP_STATUS") {
            overlay.style.color = s.statusColor
            overlay.textContent = status
        }
        if (type === "PP_UPDATE") {
            overlay.style.color = s.ppColor
            overlay.textContent = `${pp}pp`
        }
        if (type === "PP_DONE") {
            overlay.style.color = s.statusColor
            overlay.textContent = "finished"
        }
        if (type === "DIFF_LIST") {
            difficulties = event.data.difficulties
            buildMenu()
        }
    })

    chrome.storage.onChanged.addListener((changes) => {
        if (changes.overlayPosition?.newValue) {
            const p = changes.overlayPosition.newValue
            overlay.style.left = p.x + "px"
            overlay.style.top = p.y + "px"
            updateHandlePositions()
        }
    })
})

const script = document.createElement("script")
script.src = chrome.runtime.getURL("inject.js")
script.onload = () => script.remove()
document.documentElement.appendChild(script)