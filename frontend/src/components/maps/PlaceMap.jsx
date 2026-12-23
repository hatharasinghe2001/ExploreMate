import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { TILE_URL, TILE_ATTRIBUTION } from './leafletSetup';

// Read-only map showing a single place.
function PlaceMap({ lat, lon, name, className = 'h-48', zoom = 14, scrollWheelZoom = false }) {
  return (
    <div className={`overflow-hidden rounded-lg border border-emerald-100 dark:border-slate-700 ${className}`}>
      <MapContainer
        center={[lat, lon]}
        zoom={zoom}
        scrollWheelZoom={scrollWheelZoom}
        className="h-full w-full"
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <Marker position={[lat, lon]}>
          <Popup>{name}</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

export default PlaceMap;
