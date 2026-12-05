# Transmission dashboard

## Goal

Implement the Transmission screen represented by Figma section `2:67551` in the existing 1920 × 1080 vanilla HTML/CSS/JavaScript dashboard. Preserve the Overview and Production screens and reuse their shared design tokens, map, date picker, and bottom value-chain navigation.

## Layout

- Keep the established `--dashboard-top: 32px` alignment for the left breadcrumb and right date control. Do not render or reserve space for Figma's global header.
- The left column has two breadcrumb rows, a system-information card with the pipeline image, system name/code, and design/actual capacity, then the 800 Mn SAR transmission-assets summary card.
- The central map reuses Saudi Arabia's existing geography and adds the Figma transmission pipeline overlay, city-gate points, and selected gate state. Map overlays follow the same geography transform and zoom as the existing map.
- The right side has the shared date control above a fixed-height glass panel. The panel has Basic Info and Operational Details tabs; its content scrolls inside the panel and does not overlap the bottom value-chain bar.
- Select Transmission in the bottom value chain to enter the screen. Give the Transmission card the same button role, keyboard focus, Enter/Space activation, and `aria-pressed` state as the existing Production card; keep Overview and Production navigation working.

## Behavior

- Basic Info begins with Pipeline Information expanded and Storage Information and Gates Information collapsed. Accordion headers toggle their sections. Tables show the Figma fields and representative sample rows.
- Operational Details shows the transmission-volume chart, water-quality table, and asset-availability card represented by Figma.
- Clicking a city-gate marker opens a map-anchored popover beside that marker with region, gate/system identifiers, volume/capacity metrics, and a small volume chart. Clicking the close control, clicking outside the popover/map marker, or pressing Escape dismisses it while leaving the Transmission screen and active tab in place.
- Data without a supplied service source is explicitly treated as illustrative demo data.

## Visual and interaction constraints

- Use the existing Manrope, IBM Plex Sans, glass surfaces, neutral palette, and blue active-tab accent.
- Preserve the project's 8px vertical card spacing.
- Keep the right-side panel within the space above the bottom bar; hide its scrollbar while preserving wheel, trackpad, and keyboard scrolling.
- Map markers and pipeline artwork stay in the map layer, below dashboard cards and above the geography. Click targets are keyboard-operable and have accessible names.
- Do not change shared tooltip styling, existing region shapes, or Production plant points as part of this screen.

## Validation

- Run JavaScript syntax checks and exercise Overview, Production, and Transmission navigation in the browser.
- Verify the left and right first-row alignment against the alert at 32px, 8px card gaps, internal right-panel scrolling above the bottom bar, tab switching, accordion toggles, map gate popup open/close, and Escape behavior.
- Confirm the shared date picker and map zoom continue working and no Transmission overlay is visible on Overview or Production.
