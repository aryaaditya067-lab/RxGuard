import React, { useState } from 'react'
import { MapContainer, TileLayer, Circle, CircleMarker, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { medById } from '../lib/logic.js'

export const LEVEL = { red: '#dc2626', amber: '#f59e0b', green: '#16a34a' }
// Halo radius in metres around each pharmacy area, larger for a stronger sales spike
const HALO = { red: 3600, amber: 2800, green: 2000 }
const CENTER = [12.9716, 77.6146] // Bengaluru

// Live antibiotic map on OpenStreetMap. Each pharmacy area is a green, amber or red circle
// coloured by its 3-day sales trend (see areaTrends in lib/logic.js).
export default function OutbreakMap({ trends }) {
  const [sel, setSel] = useState(null)
  const outbreak = trends.find(t => t.level === 'red')
  const cur = sel ? trends.find(t => t.area === sel) : outbreak

  return (
    <div className="relative isolate overflow-hidden rounded-2xl border border-stone-200" style={{ height: 460 }}>
      <MapContainer center={CENTER} zoom={11} minZoom={9} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {trends.map(t => {
          const p = t.pharmacy
          const pos = [p.lat, p.lng]
          const color = LEVEL[t.level]
          const handlers = { mouseover: () => setSel(t.area), click: () => setSel(t.area) }
          return (
            <React.Fragment key={p.id}>
              <Circle center={pos} radius={HALO[t.level]} pathOptions={{ color, weight: 1, fillColor: color, fillOpacity: t.level === 'red' ? 0.32 : 0.2 }} eventHandlers={handlers} />
              <CircleMarker center={pos} radius={t.level === 'red' ? 10 : 7} pathOptions={{ color: '#fff', weight: 2.5, fillColor: color, fillOpacity: 1 }} eventHandlers={handlers}>
                <Tooltip direction="top" offset={[0, -8]} permanent={t.level !== 'green'}>
                  <b>{t.area}</b>{t.medId ? ` · ${t.ratio.toFixed(1)}x` : ''}
                </Tooltip>
              </CircleMarker>
            </React.Fragment>
          )
        })}
      </MapContainer>

      <div className="absolute left-3 bottom-8 z-[1000] flex flex-wrap gap-3 rounded-xl bg-white/90 px-3 py-2 text-[12px] font-semibold text-stone-700 shadow">
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-green-600" />Normal</span>
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-amber-500" />Rising 1.6x+</span>
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-red-600" />Outbreak 3x+</span>
      </div>

      {cur && (
        <div className="absolute right-3 top-3 z-[1000] w-[230px] rounded-2xl bg-white/95 p-3 text-[13px] shadow-lg">
          <div className="font-bold text-stone-900">{cur.area}</div>
          <div className="text-stone-600">{cur.pharmacy.name}</div>
          <div className="mt-1 text-stone-700">Antibiotic sales, last 3 days: <b>{cur.totalRecent}</b></div>
          {cur.medId
            ? <div className="text-stone-700">{medById(cur.medId).name.split(' ')[0]}: <b style={{ color: LEVEL[cur.level] }}>{cur.ratio.toFixed(1)}x</b> usual rate</div>
            : <div className="text-stone-500">No unusual rise</div>}
        </div>
      )}
    </div>
  )
}
