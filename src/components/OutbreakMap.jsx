import React, { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet.heat'
import 'leaflet/dist/leaflet.css'
import { medById } from '../lib/logic.js'

export const LEVEL = { red: '#dc2626', amber: '#f59e0b', green: '#16a34a' }
const LABEL = { red: 'Outbreak', amber: 'Rising', green: 'Normal' }

// Soft, clean basemap so the heat colours stand out; the map data is still OpenStreetMap.
const CSS = `
.rx-map .leaflet-tile-pane { filter: grayscale(.85) contrast(.92) brightness(1.06); }
.rx-map .leaflet-container { background: #f4efe7; font-family: inherit; }
.rx-pin { position: relative; width: 14px; height: 14px; transform: translate(-7px, -7px); cursor: pointer; }
.rx-pin .rx-label { position: absolute; left: 50%; transform: translateX(-50%); }
.rx-amber .rx-label, .rx-green .rx-label { bottom: 20px; }
.rx-red .rx-label { top: 22px; }
.rx-dot { display: block; position: relative; width: 14px; height: 14px; border-radius: 999px; border: 2.5px solid #fff; box-shadow: 0 1px 6px rgba(0,0,0,.35); flex: none; }
.rx-red .rx-dot::after { content: ''; position: absolute; inset: -9px; border-radius: 999px; border: 2px solid #dc2626; animation: rxpulse 1.8s ease-out infinite; }
@keyframes rxpulse { 0% { transform: scale(.5); opacity: .9 } 100% { transform: scale(1.5); opacity: 0 } }
.rx-label { padding: 2px 8px; border-radius: 999px; background: rgba(255,255,255,.96); color: #292524; font-size: 12px; font-weight: 700; box-shadow: 0 1px 6px rgba(0,0,0,.18); white-space: nowrap; }
.rx-label b { margin-left: 4px; }
.rx-green .rx-label { display: none; }
.rx-green:hover .rx-label, .rx-pin.rx-active .rx-label { display: block; }
@media (prefers-reduced-motion: reduce) { .rx-red .rx-dot::after { animation: none; } }
`

// Heat layer: one blob per pharmacy area, hotter when the 3-day trend is higher.
function HeatLayer({ points }) {
  const map = useMap()
  useEffect(() => {
    const radiusFor = z => Math.round(24 + (z - 9) * 10)
    const layer = L.heatLayer(points, {
      radius: radiusFor(map.getZoom()), blur: 32, minOpacity: 0.45, max: 1,
      gradient: { 0.15: '#22c55e', 0.45: '#facc15', 0.7: '#f97316', 1: '#dc2626' }
    }).addTo(map)
    const onZoom = () => layer.setOptions({ radius: radiusFor(map.getZoom()) })
    map.on('zoomend', onZoom)
    return () => { map.off('zoomend', onZoom); map.removeLayer(layer) }
  }, [map, points])
  return null
}

// Live antibiotic map on OpenStreetMap: a heat layer plus a pin per pharmacy area.
export default function OutbreakMap({ trends }) {
  const [sel, setSel] = useState(null)
  const outbreak = trends.find(t => t.level === 'red')
  const cur = sel ? trends.find(t => t.area === sel) : outbreak || trends[0]

  const points = useMemo(() => {
    const maxSales = Math.max(1, ...trends.map(t => t.totalRecent))
    const out = []
    trends.forEach((t, i) => {
      const { lat, lng } = t.pharmacy
      const base = t.medId ? Math.min(1, 0.2 + (t.ratio / 3.3) * 0.8) : 0.12 + 0.18 * (t.totalRecent / maxSales)
      out.push([lat, lng, base])
      // a few softer points around the centre make a natural blob instead of one hard dot
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2 + i
        const d = 0.006 + 0.004 * ((k % 3) + 1) / 3
        out.push([lat + Math.sin(a) * d, lng + Math.cos(a) * d * 1.05, base * 0.7])
      }
    })
    return out
  }, [trends])

  const bounds = useMemo(() => L.latLngBounds(trends.map(t => [t.pharmacy.lat, t.pharmacy.lng])), [trends])

  const icon = t => L.divIcon({
    className: '',
    iconSize: [0, 0],
    html: `<div class="rx-pin rx-${t.level} ${sel === t.area ? 'rx-active' : ''}"><span class="rx-dot" style="background:${LEVEL[t.level]}"></span><span class="rx-label">${t.area}${t.medId && t.level !== 'green' ? `<b style="color:${LEVEL[t.level]}">${t.ratio.toFixed(1)}x</b>` : ''}</span></div>`
  })

  return (
    <div className="rx-map relative isolate overflow-hidden rounded-3xl border border-stone-200 shadow-[0_18px_40px_-24px_rgba(120,60,10,.45)]" style={{ height: 500 }}>
      <style>{CSS}</style>
      <MapContainer bounds={bounds} boundsOptions={{ padding: [24, 24] }} minZoom={9} scrollWheelZoom={false} zoomControl style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <HeatLayer points={points} />
        {trends.map(t => (
          <Marker key={t.pharmacy.id + t.level + (sel === t.area)} position={[t.pharmacy.lat, t.pharmacy.lng]} icon={icon(t)} zIndexOffset={t.level === 'red' ? 1000 : t.level === 'amber' ? 500 : 0}
            eventHandlers={{ mouseover: () => setSel(t.area), click: () => setSel(t.area) }} />
        ))}
      </MapContainer>

      <div className="absolute left-3 bottom-8 z-[1000] rounded-2xl bg-white/95 px-3.5 py-2.5 shadow">
        <div className="h-2 w-44 rounded-full" style={{ background: 'linear-gradient(90deg,#22c55e,#facc15,#f97316,#dc2626)' }} />
        <div className="mt-1 flex w-44 justify-between text-[11px] font-semibold text-stone-600"><span>Normal</span><span>Rising 1.6x</span><span>Outbreak 3x</span></div>
      </div>

      {cur && (
        <div className="absolute right-3 bottom-8 z-[1000] w-[236px] rounded-2xl bg-white/95 p-3.5 text-[13px] shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[15px] font-extrabold text-stone-900">{cur.area}</div>
            <span className="rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ background: LEVEL[cur.level] }}>{LABEL[cur.level]}</span>
          </div>
          <div className="text-stone-500">{cur.pharmacy.name}</div>
          {cur.medId
            ? <div className="mt-2 flex items-end gap-2"><span className="text-[30px] font-extrabold leading-none tabular-nums" style={{ color: LEVEL[cur.level] }}>{cur.ratio.toFixed(1)}x</span><span className="pb-0.5 text-stone-600">{medById(cur.medId).name.split(' ')[0]} vs usual</span></div>
            : <div className="mt-2 text-stone-500">No unusual rise</div>}
          <div className="mt-2 border-t border-stone-200 pt-2 text-stone-700">Antibiotic sales, last 3 days: <b>{cur.totalRecent}</b></div>
        </div>
      )}
    </div>
  )
}
