# RT PP Counter

A Chrome extension that shows a live PP counter while playing [RhythmTyper](https://rhythmtyper.com).

## Features

- Live PP that updates as you play
- DT and HT mod support
- Multiple difficulty selection
- Draggable and resizable overlay
- Custom skin support
- Status messages while loading (fetching map, loading chart, etc.)

## Installation

1. Download the latest `rt-pp-counter.zip` from [Releases](../../releases)
2. Unzip it
3. Go to `chrome://extensions`
4. Enable **Developer mode** (toggle in the top right)
5. Click **Load unpacked**
6. Select the unzipped folder

## Usage

### Overlay
- The overlay appears in the top left corner when you load a map
- **Drag** it anywhere on screen
- **Grab the corner dots** (visible on hover) to resize
- **Double click** to open the mod/difficulty menu

### Mods
- Open the menu by double clicking the overlay
- Select **DT** or **HT** — only one can be active at a time
- OD is automatically recalculated for the selected mod
- Click the active mod again to deselect it

### Multiple Difficulties
- If a map has more than one difficulty, double click the overlay and the menu will show a difficulty section
- Click any difficulty to switch to it and recalculate

### Skins
- Click the extension icon to open the popup
- Click **Load Skin** to load a `.json` skin file
- Select a skin from the dropdown to apply it
- The preview updates live as you switch skins
- Click **Reset Position** to move the overlay back to the top left

## Custom Skins

Skins are `.json` files. Download one someone made or create your own:

```json
{
    "name": "My Skin",
    "fontFamily": "'Courier New', monospace",
    "fontSize": "13px",
    "background": "rgba(0,0,0,0.6)",
    "border": "1px solid rgba(255,255,255,0.15)",
    "borderRadius": "6px",
    "padding": "6px 10px",
    "statusColor": "#888888",
    "ppColor": "#ffffff"
}
```

Any field you leave out will fall back to the default skin, so you only need to include what you want to change.

## Limitations

- DT/HT must be selected manually via the overlay menu since the game does not expose active mods
- Multiple difficulty selection is manual for the same reason
- PP values are approximate and may differ slightly from any official calculation

## Notes

Some of these limitations are due to what the game currently exposes via its API and game state. As RhythmTyper continues to be updated, things like active mod detection and automatic difficulty selection may become possible without manual input.

## License

[MIT](LICENSE)
