import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { KUWAIT, ORIGINS } from '../types'
const icon = (e: string) => L.divIcon({ html: `<div class="map-pin ${e}"><span></span></div>`, className: '', iconSize: [24, 24], iconAnchor: [12, 12] })
export default function ShipMap({ origin, frac }: { origin: string; frac: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ref.current) return
    const o = ORIGINS[origin] || ORIGINS.Dubai
    const map = L.map(ref.current, { zoomControl: false, attributionControl: true })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors', maxZoom: 18 }).addTo(map)
    L.polyline([o, KUWAIT], { color: '#0D47D9', weight: 3, dashArray: '6 8' }).addTo(map)
    L.marker(o, { icon: icon('origin') }).addTo(map)
    L.marker(KUWAIT, { icon: icon('destination') }).addTo(map)
    const pos: [number, number] = [o[0] + (KUWAIT[0] - o[0]) * frac, o[1] + (KUWAIT[1] - o[1]) * frac]
    L.marker(pos, { icon: icon('shipment') }).addTo(map)
    map.fitBounds(L.latLngBounds([o, KUWAIT]), { padding: [30, 30] })
    setTimeout(() => map.invalidateSize(), 100)
    return () => { map.remove() }
  }, [origin, frac])
  return <div ref={ref} className="h-56 w-full rounded-xl overflow-hidden z-0" />
}
