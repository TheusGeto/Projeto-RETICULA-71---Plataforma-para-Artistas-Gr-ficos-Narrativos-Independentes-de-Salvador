import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { User } from '../App';
import { AlertCircle, MapPin, Loader } from 'lucide-react';
import { toast } from 'sonner';

// Corrigir ícones padrão do Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png'
});

interface MapPin {
  id: string;
  name: string;
  type: 'event' | 'opportunity' | 'studio' | 'user';
  lat: number;
  lng: number;
  description?: string;
  date?: string;
  location?: string;
  company?: string;
}

interface MapComponentProps {
  events: any[];
  opportunities: any[];
  currentUser: User;
  filterType?: 'all' | 'events' | 'opportunities';
  userVisible?: boolean;
}

const getUserLocationIcon = () => {
  return L.icon({
    iconUrl: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="18" fill="%231E3A8A" stroke="black" stroke-width="2"/><circle cx="20" cy="20" r="6" fill="white"/></svg>',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
  });
};

const getEventIcon = () => {
  return L.icon({
    iconUrl: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="18" fill="%23DB2777" stroke="black" stroke-width="2"/><text x="20" y="26" font-size="24" text-anchor="middle" fill="white">🎉</text></svg>',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
  });
};

const getOpportunityIcon = () => {
  return L.icon({
    iconUrl: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="18" fill="%231E3A8A" stroke="black" stroke-width="2"/><text x="20" y="26" font-size="24" text-anchor="middle" fill="white">💼</text></svg>',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
  });
};

// Componente para centralizar mapa na localização do usuário
const MapRecenter = ({ center }: { center: [number, number] | null }) => {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.setView(center, 13);
    }
  }, [center, map]);

  return null;
};

export function MapComponent({ events, opportunities, currentUser, filterType = 'all', userVisible = true }: MapComponentProps) {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [locationLoading, setLocationLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [pins, setPins] = useState<MapPin[]>([]);
  const mapPins = useRef<MapPin[]>([]);

  // Salvador coordinates
  const SALVADOR_CENTER: [number, number] = [-12.9714, -38.5014];

  useEffect(() => {
    // Solicitar geolocalização do usuário
    const requestUserLocation = () => {
      if (!navigator.geolocation) {
        setLocationError('Geolocalização não suportada neste navegador');
        setLocationLoading(false);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
          setLocationLoading(false);
          toast.success('📍 Localização do usuário obtida');
        },
        (error) => {
          console.warn('Erro ao obter localização:', error);
          setLocationError(error.message);
          setLocationLoading(false);
          // Não mostrar toast de erro aqui, apenas usar as coordenadas padrão
        }
      );
    };

    if (userVisible) requestUserLocation(); else setLocationLoading(false);
  }, [userVisible]);

  // Construir array de pins
  useEffect(() => {
    mapPins.current = [];

    // Adicionar eventos
    if (filterType === 'all' || filterType === 'events') {
      events.forEach((event) => {
        if (event.latitude && event.longitude) {
          mapPins.current.push({
            id: event.id,
            name: event.title,
            type: 'event',
            lat: event.latitude,
            lng: event.longitude,
            description: event.description,
            date: event.date,
            location: event.location
          });
        }
      });
    }

    // Adicionar oportunidades
    if (filterType === 'all' || filterType === 'opportunities') {
      opportunities.forEach((opp) => {
        if (opp.latitude && opp.longitude) {
          mapPins.current.push({
            id: opp.id,
            name: opp.title,
            type: 'opportunity',
            lat: opp.latitude,
            lng: opp.longitude,
            description: opp.description,
            company: opp.company,
            location: opp.location
          });
        }
      });
    }
    setPins([...mapPins.current]);
  }, [events, opportunities, filterType]);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border-4 border-black shadow-xl" style={{ pointerEvents: 'auto' }}>
      {/* Status de Localização */}
      {locationLoading && (
        <div className="absolute top-4 left-4 bg-white rounded-xl px-4 py-3 border-3 border-black shadow-lg z-0 flex items-center gap-2" style={{ pointerEvents: 'none' }}>
          <Loader size={18} className="animate-spin text-[#B8F23D]" />
          <span className="text-sm font-bold text-[#171717]">Obtendo localização...</span>
        </div>
      )}

      {locationError && (
        <div className="absolute top-4 left-4 bg-white rounded-xl px-4 py-3 border-3 border-yellow-400 shadow-lg z-0 flex items-center gap-2 max-w-xs" style={{ pointerEvents: 'none' }}>
          <AlertCircle size={18} className="text-yellow-600 flex-shrink-0" />
          <span className="text-xs font-semibold text-gray-700">
            Permita a localização para uma melhor experiência
          </span>
        </div>
      )}

      {/* Contagem de Pins */}
      <div className="absolute bottom-4 right-4 bg-[#B8F23D] rounded-xl px-4 py-2 border-2 border-black shadow-lg z-0" style={{ pointerEvents: 'none' }}>
        <p className="text-sm font-bold text-[#171717]">
          📍 {pins.length} local{mapPins.current.length !== 1 ? 'is' : ''}
        </p>
      </div>

      {/* Mapa Leaflet */}
      <MapContainer
        center={userLocation || SALVADOR_CENTER}
        zoom={13}
        style={{ width: '100%', height: '100%' }}
        className="rounded-2xl"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {/* Recentrar mapa */}
        <MapRecenter center={userLocation} />

        {/* Marcador do usuário */}
        {userLocation && userVisible && (
          <Marker position={userLocation} icon={getUserLocationIcon()}>
            <Popup className="custom-popup">
              <div className="p-2">
                <p className="font-bold text-[#171717]">📍 Sua localização</p>
                <p className="text-xs text-gray-600">
                  {userLocation[0].toFixed(4)}, {userLocation[1].toFixed(4)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Marcadores de eventos e oportunidades */}
        {pins.map((pin) => (
          <Marker
            key={pin.id}
            position={[pin.lat, pin.lng]}
            icon={pin.type === 'event' ? getEventIcon() : getOpportunityIcon()}
          >
            <Popup className="custom-popup">
              <div className="p-3 max-w-xs">
                <p className="font-bold text-[#171717] mb-1">
                  {pin.type === 'event' ? '🎉' : '💼'} {pin.name}
                </p>
                {pin.location && (
                  <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                    <MapPin size={12} /> {pin.location}
                  </p>
                )}
                {pin.date && (
                  <p className="text-xs text-gray-600 mb-1">📅 {pin.date}</p>
                )}
                {pin.company && (
                  <p className="text-xs text-gray-600 mb-1">🏢 {pin.company}</p>
                )}
                {pin.description && (
                  <p className="text-xs text-gray-700 mt-2 font-semibold">
                    {pin.description.substring(0, 80)}...
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* CSS customizado para popups */}
      <style>{`
        .custom-popup .leaflet-popup-content-wrapper {
          border-radius: 12px;
          border: 3px solid black;
          box-shadow: 4px 4px 0px rgba(0, 0, 0, 0.1);
          background-color: white;
        }
        .custom-popup .leaflet-popup-content {
          margin: 0;
        }
        .custom-popup .leaflet-popup-tip {
          background-color: white;
          border: 3px solid black;
        }
        .leaflet-container {
          z-index: 1 !important;
        }
        .leaflet-control {
          z-index: 2 !important;
        }
      `}</style>
    </div>
  );
}
