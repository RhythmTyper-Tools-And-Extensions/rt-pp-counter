const DEFAULT_SKIN = {
    name: "Default",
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

let skins = {}
let activeSkinName = "Default"

const preview = document.getElementById("preview")
const skinSelect = document.getElementById("skin-select")
const status = document.getElementById("status")

function showStatus(msg, duration = 2000) {
    status.textContent = msg
    setTimeout(() => status.textContent = "", duration)
}

function applyPreview(skin) {
    const s = { ...DEFAULT_SKIN, ...skin }
    Object.assign(preview.style, {
        fontFamily: s.fontFamily,
        fontSize: s.fontSize,
        color: s.ppColor,
        background: s.background,
        border: s.border,
        borderRadius: s.borderRadius,
        padding: s.padding,
    })
}

function rebuildSelect() {
    skinSelect.innerHTML = ""
    const names = ["Default", ...Object.keys(skins).filter(n => n !== "Default")]
    for (const name of names) {
        const opt = document.createElement("option")
        opt.value = name
        opt.textContent = name
        if (name === activeSkinName) opt.selected = true
        skinSelect.appendChild(opt)
    }
}

function load() {
    chrome.storage.local.get(["skins", "activeSkin"], (data) => {
        skins = data.skins || {}
        activeSkinName = data.activeSkin || "Default"
        rebuildSelect()
        const current = activeSkinName === "Default" ? DEFAULT_SKIN : skins[activeSkinName]
        applyPreview(current || DEFAULT_SKIN)
    })
}

skinSelect.addEventListener("change", () => {
    activeSkinName = skinSelect.value
    const skin = activeSkinName === "Default" ? DEFAULT_SKIN : skins[activeSkinName]
    applyPreview(skin || DEFAULT_SKIN)
    chrome.storage.local.set({ activeSkin: activeSkinName })
    chrome.storage.local.set({ activeSkinData: skin })
    showStatus("Skin applied")
})

document.getElementById("btn-load").addEventListener("click", () => {
    document.getElementById("file-input").click()
})

document.getElementById("file-input").addEventListener("change", (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
        try {
            const skin = JSON.parse(ev.target.result)
            if (!skin.name) { showStatus("Skin missing 'name' field"); return }
            skins[skin.name] = skin
            activeSkinName = skin.name
            chrome.storage.local.set({ skins, activeSkin: skin.name, activeSkinData: skin })
            rebuildSelect()
            applyPreview(skin)
            showStatus(`Loaded: ${skin.name}`)
        } catch {
            showStatus("Invalid skin file")
        }
    }
    reader.readAsText(file)
    e.target.value = ""
})

document.getElementById("btn-delete").addEventListener("click", () => {
    if (activeSkinName === "Default") { showStatus("Can't delete Default"); return }
    delete skins[activeSkinName]
    activeSkinName = "Default"
    chrome.storage.local.set({ skins, activeSkin: "Default", activeSkinData: DEFAULT_SKIN })
    rebuildSelect()
    applyPreview(DEFAULT_SKIN)
    showStatus("Skin deleted")
})

document.getElementById("btn-reset").addEventListener("click", () => {
    chrome.storage.local.set({ overlayPosition: { x: 16, y: 16 } })
    showStatus("Position reset — reload the page")
})

load()