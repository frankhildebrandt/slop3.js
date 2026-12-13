const shapes = {
  cells: '<path d="m3 8 6-5 6 4 6-1v11l-6 4-7-4-5 1zM3 8l7 3 5-4m-5 4-2 6m2-6 5 4 6 2m-6-2v6"/>',
  swatches: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 17.5 17.5 14l3.5 3.5-3.5 3.5z"/>',
  loft: '<ellipse cx="12" cy="4" rx="5" ry="2"/><path d="M7 4c3 7-8 8-1 16 2 2 10 2 12 0 7-8-4-9-1-16M4 14c4 3 12 3 16 0"/>',
  sweep: '<path d="M2 15C5 15 4 5 8 5s4 14 0 14 1-14 7-14 4 14 0 14 1-14 7-14"/>',
  views: '<rect x="3" y="3" width="7" height="6" rx="1"/><rect x="14" y="3" width="7" height="6" rx="1"/><path d="M6 9v3h12V9m-6 3v3"/><rect x="3" y="15" width="18" height="6" rx="1"/>',
  probe: '<circle cx="12" cy="12" r="5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  steps: '<path d="M3 20v-5h6v-5h6V5h6v15zM9 15h12M15 10h6"/>',
  frustum: '<path d="m3 10 17-7v18L3 14zM8 8v8m4-10v12M4 12h17" />',
  geometry: '<path d="m3 8 8-5 9 4 1 9-8 5-9-4zM3 8l10 13 7-14M3 8l9 3 8-4m-8 4-1-8m1 8 1 10"/>',
  slots: '<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zm1 4h4"/>',
  ranges: '<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M8 4v6m8 4v6"/>',
  surfaces: '<path d="m12 2 9 5v10l-9 5-9-5V7zm0 20V12m-9-5 9 5 9-5"/>',
  vertices: '<path d="m6 6 4.3-2.3m3.4 0L18 6m2 3v6m-2 3-4.3 2.3m-3.4 0L6 18m-2-3V9m2-1 4 3m4 0 4-3m-6 6v5"/><circle cx="12" cy="3" r="1.6"/><circle cx="4" cy="7" r="1.6"/><circle cx="20" cy="7" r="1.6"/><circle cx="4" cy="17" r="1.6"/><circle cx="20" cy="17" r="1.6"/><circle cx="12" cy="21" r="1.6"/><circle cx="12" cy="12" r="1.6"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  batches: '<path d="m12 2 5 2.7v5.6l-5 2.8-5-2.8V4.7zM7 10.3l-5 2.8v5.6l5 2.8 5-2.8v-5.6l5-2.8 5 2.8v5.6l-5 2.8-5-2.8M7 4.7l5 2.8 5-2.8m-5 2.8v5.6m-10 0 5 2.8 5-2.8 5 2.8 5-2.8M7 15.9v5.6m10-5.6v5.6"/>',
  pass: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 9 5 3-5 3z"/>',
  boxes: '<rect x="6" y="8" width="12" height="8" rx="1"/><path d="M3 7V3h4m10 0h4v4m0 10v4h-4M7 21H3v-4"/>',
  reuse: '<path d="M3 12a9 9 0 0 1 16-5l2 2m0-6v6h-6M21 12a9 9 0 0 1-16 5l-2-2m0 6v-6h6"/>',
  volume: '<path d="m12 2 9 5v10l-9 5-9-5V7zm-9 5 9 5 9-5m-18 5 9 5 9-5m-9 0v10"/>',
  uploads: '<path d="M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  expand: '<path d="M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6"/>',
  shrink: '<path d="M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6"/>',
  controls: '<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  mouse: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
  external: '<path d="M6 18 18 6M7 6h11v11"/>',
  camera: '<path d="m2 12 10-9 10 9M5 10v10h14V10M10 20v-6h4v6"/>',
}

export type Icon = keyof typeof shapes

export function icon(name: Icon) {
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`
}
