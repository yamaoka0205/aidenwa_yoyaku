import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

const TILE = 256
const MIN_Z = 5
const MAX_Z = 18

export type LatLng = { lat: number; lng: number }

function world(lat: number, lng: number, zoom: number) {
  const n = 2 ** zoom
  const x = ((lng + 180) / 360) * n * TILE
  const rad = (lat * Math.PI) / 180
  const y = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n * TILE
  return { x, y }
}

function fromWorld(x: number, y: number, zoom: number): LatLng {
  const n = 2 ** zoom
  const lng = (x / (n * TILE)) * 360 - 180
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / (n * TILE)))) * 180) / Math.PI
  return { lat, lng }
}

type Props = {
  pin: LatLng | null
  onPin: (point: LatLng) => void
  /** 住所検索や現在地でピンが変わったときだけ、地図をその位置へ寄せる */
  focusKey?: string
}

export function PinMap({ pin, onPin, focusKey }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 480, h: 280 })
  const [center, setCenter] = useState<LatLng>(pin ?? { lat: 35.681236, lng: 139.767125 })
  const [zoom, setZoom] = useState(15)
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null)

  useEffect(() => {
    if (!pin || !focusKey) return
    setCenter(pin)
    // focusKey が変わったときだけ寄せる。地図クリックでは動かさない。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const centerPx = world(center.lat, center.lng, zoom)
  const originX = centerPx.x - size.w / 2
  const originY = centerPx.y - size.h / 2
  const n = 2 ** zoom
  const x0 = Math.floor(originX / TILE)
  const y0 = Math.floor(originY / TILE)
  const x1 = Math.floor((originX + size.w) / TILE)
  const y1 = Math.floor((originY + size.h) / TILE)
  const tiles: { key: string; left: number; top: number; src: string }[] = []
  for (let ty = y0; ty <= y1; ty += 1) {
    if (ty < 0 || ty >= n) continue
    for (let tx = x0; tx <= x1; tx += 1) {
      const wrapped = ((tx % n) + n) % n
      tiles.push({
        key: `${zoom}-${tx}-${ty}`,
        left: tx * TILE - originX,
        top: ty * TILE - originY,
        src: `https://tile.openstreetmap.org/${zoom}/${wrapped}/${ty}.png`,
      })
    }
  }

  const pinPx = pin ? world(pin.lat, pin.lng, zoom) : null

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, cx: centerPx.x, cy: centerPx.y, moved: false }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current) return
    const dx = event.clientX - current.x
    const dy = event.clientY - current.y
    if (Math.hypot(dx, dy) > 4) current.moved = true
    setCenter(fromWorld(current.cx - dx, current.cy - dy, zoom))
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const current = drag.current
    drag.current = null
    if (!current || current.moved || !box.current) return
    const rect = box.current.getBoundingClientRect()
    onPin(fromWorld(originX + (event.clientX - rect.left), originY + (event.clientY - rect.top), zoom))
  }

  return (
    <div className="pinmap">
      <div
        className="pinmap__stage"
        ref={box}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        role="application"
        aria-label="店舗の位置。ドラッグで移動、クリックでピンを刺します"
      >
        {tiles.map((tile) => (
          <img
            key={tile.key}
            className="pinmap__tile"
            alt=""
            src={tile.src}
            width={TILE}
            height={TILE}
            draggable={false}
            style={{ left: tile.left, top: tile.top }}
          />
        ))}
        {pin && pinPx ? (
          <span className="pinmap__pin" style={{ left: pinPx.x - originX, top: pinPx.y - originY }} />
        ) : (
          <span className="pinmap__hint">クリックでピンを刺す</span>
        )}
      </div>
      <div className="pinmap__zoom">
        <button type="button" onClick={() => setZoom((value) => Math.min(MAX_Z, value + 1))} aria-label="拡大">
          ＋
        </button>
        <button type="button" onClick={() => setZoom((value) => Math.max(MIN_Z, value - 1))} aria-label="縮小">
          －
        </button>
      </div>
      <p className="pinmap__attr">地図 © OpenStreetMap</p>
    </div>
  )
}

export async function geocodeAddress(query: string): Promise<LatLng | null> {
  const trimmed = query.trim()
  if (!trimmed) return null
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=jp&q=${encodeURIComponent(trimmed)}`
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) return null
  const rows = (await res.json()) as { lat?: string; lon?: string }[]
  const hit = rows[0]
  if (!hit?.lat || !hit.lon) return null
  const lat = Number(hit.lat)
  const lng = Number(hit.lon)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  return { lat, lng }
}

export async function reverseGeocode(point: LatLng): Promise<string | null> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${point.lat}&lon=${point.lng}`
  const res = await fetch(url, { headers: { Accept: 'application/json', 'Accept-Language': 'ja' } })
  if (!res.ok) return null
  const body = (await res.json()) as { display_name?: string }
  return body.display_name?.trim() || null
}
