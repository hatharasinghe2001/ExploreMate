import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import { TILE_URL, TILE_ATTRIBUTION } from './leafletSetup';

const round6 = (n) => Math.round(n * 1e6) / 1e6;

function ClickToPlace({ onPick }) {
  useMapEvents({
    click(e) {
      onPick({ lat: round6(e.latlng.lat), lon: round6(e.latlng.lng) });
    },
  });
  return null;
}

// Pans to the marker when it is moved from outside (e.g. typed coordinates)
// and ends up off-screen.
function KeepInView({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position && !map.getBounds().contains(position)) {
      map.setView(position, Math.max(map.getZoom(), 13));
    }
  }, [map, position]);
  return null;
}

// Map for picking a location: click to drop the pin, or drag it.
// `value` is { lat, lon } or null; `center` is used when there's no value.
function InteractiveMap({ value, onChange, center, zoom = 11, className = 'h-72' }) {
  const markerRef = useRef(null);
  const position = value ? [value.lat, value.lon] : null;

  const markerHandlers = useMemo(
    () => ({
      dragend() {
        const ll = markerRef.current?.getLatLng();
        if (ll) onChange({ lat: round6(ll.lat), lon: round6(ll.lng) });
      },
    }),
    [onChange]
  );

  return (
    <div className={`overflow-hidden rounded-xl border border-gray-300 dark:border-slate-600 ${className}`}>
      <MapContainer
        center={position ?? [center.lat, center.lon]}
        zoom={position ? 13 : zoom}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <ClickToPlace onPick={onChange} />
        {position && (
          <>
            <Marker position={position} draggable eventHandlers={markerHandlers} ref={markerRef} />
            <KeepInView position={position} />
          </>
        )}
      </MapContainer>
    </div>
  );
}

export default InteractiveMap;
