# 🗺️ Sistema de Mapeamento Interativo - Documentação

## Overview
O AxéLab agora possui um mapa interativo com Leaflet que:
- ✅ Localiza o usuário via geolocalização do navegador
- ✅ Exibe pins de eventos e oportunidades em Salvador
- ✅ Permite filtros (todos, apenas eventos, apenas oportunidades)
- ✅ Geocodifica automaticamente endereços em coordenadas

## Arquitetura

### Componentes
1. **MapComponent.tsx** - Componente principal do mapa
   - Gerencia Leaflet
   - Exibe pins e popups
   - Geolocaliza o usuário
   - Gerencia filtros

2. **geocoding.ts** - Utilidades de geocodificação
   - `geocodifyAddress()` - Converte endereço em lat/lng
   - `geocodifyAddresses()` - Versão em batch
   - `getNeighborhoodCoordinates()` - Fallback de bairros conhecidos
   - `SALVADOR_NEIGHBORHOODS` - Cache de coordenadas

3. **Explore.tsx** - Integração no mapa
   - Exibe `MapComponent` na aba "Mapa"
   - Passa eventos, oportunidades e usuario

### Fluxo de Dados

```
PublishNew (formulário)
    ↓
geocodifyAddress() [Nominatim API]
    ↓
Backend (salva latitude + longitude)
    ↓
fetchEvents() / fetchOpportunities()
    ↓
MapComponent (exibe pins)
```

## Como Adicionar Latitude/Longitude aos Novos Eventos/Oportunidades

### No Backend (Backend Developer)

1. **Schema Prisma** - Adicionar campos ao modelo Event/Opportunity:
```prisma
model Event {
  id        String   @id @default(cuid())
  title     String
  location  String    // Endereço em texto (ex: "Pelourinho, Salvador")
  latitude  Float?    // Coordenada Y
  longitude Float?    // Coordenada X
  date      DateTime
  // ... outros campos
}

model Opportunity {
  id        String   @id @default(cuid())
  title     String
  location  String    // Endereço em texto
  latitude  Float?    // Coordenada Y
  longitude Float?    // Coordenada X
  // ... outros campos
}
```

2. **API Backend** - Ao criar/atualizar eventos:
```typescript
// Na rota POST /api/events
import { geocodifyAddress } from '../utils/geocoding'; // Se usar Node.js

const geocodeResult = await geocodifyAddress(body.location);
const event = await prisma.event.create({
  data: {
    ...body,
    latitude: geocodeResult.latitude,
    longitude: geocodeResult.longitude
  }
});
```

**OU**, se preferir usar uma API diferente no backend:
- **Google Maps API** (pago, mais preciso)
- **Mapbox API** (pago)
- **PostGIS** (se usar banco com suporte geoespacial)

### No Frontend (Frontend Developer)

1. **Formulário PublishNew.tsx** - Adicionar campos opcionais:
```typescript
const [eventLocation, setEventLocation] = useState('');
const [eventLatitude, setEventLatitude] = useState<number | null>(null);
const [eventLongitude, setEventLongitude] = useState<number | null>(null);

// Ao submeter:
const geocode = await geocodifyAddress(eventLocation);
if (geocode.success) {
  // Enviar ao backend com as coordenadas
  const response = await createEvent({
    ...eventData,
    location: eventLocation,
    latitude: geocode.latitude,
    longitude: geocode.longitude
  });
}
```

2. **Validação** - Se o endereço não for geocodificado:
```typescript
if (!geocode.success) {
  toast.error('Endereço não encontrado. Tente ser mais específico.');
  // Permitir salvamento sem coordenadas (fallback)
}
```

## Usar a Geocodificação

### Exemplo: Geocodificar um Endereço

```typescript
import { geocodifyAddress, getNeighborhoodCoordinates } from '../utils/geocoding';

// Opção 1: Endereço completo
const result = await geocodifyAddress('Rua Carlos Gomes, Pelourinho, Salvador');
console.log(result); // { latitude: -12.971, longitude: -38.536, success: true }

// Opção 2: Apenas bairro (fallback rápido)
const coords = getNeighborhoodCoordinates('Barra');
console.log(coords); // [-13.0010, -38.5333]
```

### Exemplo: Geocodificar Múltiplos Endereços

```typescript
import { geocodifyAddresses } from '../utils/geocoding';

const addresses = [
  'Pelourinho, Salvador',
  'Barra, Salvador',
  'Rio Vermelho, Salvador'
];

const results = await geocodifyAddresses(addresses);
// Resultado: [
//   { latitude: -12.971, longitude: -38.536, success: true },
//   { latitude: -13.001, longitude: -38.533, success: true },
//   { latitude: -13.005, longitude: -38.501, success: true }
// ]
```

## Geolocalização do Usuário

O mapa pede permissão ao usuário para:
1. ✅ Obter a localização exata via GPS/rede
2. ✅ Mostrar um pin azul com a localização do usuário
3. ✅ Usar como ponto de referência

**Nota:** O navegador só permite isso se o site usar HTTPS (ou localhost para desenvolvimento).

## Estrutura de Dados dos Pins

```typescript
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
```

## Filtros de Pins

Na aba de Conexões, o usuário pode:
- 🗺️ Ver TODOS os eventos e oportunidades
- 🎉 Filtrar APENAS eventos
- 💼 Filtrar APENAS oportunidades

Implementado via prop `filterType` do `MapComponent`:
```typescript
<MapComponent
  events={events}
  opportunities={opportunities}
  currentUser={user}
  filterType="all" // 'all' | 'events' | 'opportunities'
/>
```

## Limites e Considerações

### API Nominatim
- **Rate limit**: ~1 request por segundo
- **Free tier**: Sem limite, mas respeitar ToS
- **Timeout**: ~10-30 segundos
- **Precisão**: Média (80-90% de precisão em Salvador)

### Melhorias Futuras
1. Cache de geocodificações (LocalStorage/Redis)
2. Sugerir endereços enquanto o usuário digita (autocomplete)
3. Mapa de heatmap mostrando áreas mais ativas
4. Filtrar por raio de distância (ex: "eventos a 5km")
5. Modo Street View do Leaflet
6. Exportar eventos/oportunidades como iCal

## Troubleshooting

### "Erro ao conectar com o serviço de localização"
- Nominatim pode estar down
- Firewall pode estar bloqueando
- Verificar console para mais detalhes

### "Endereço não encontrado"
- Endereço muito genérico (ex: "Centro")
- Usar nome do bairro em vez de rua
- Cair para fallback de bairros conhecidos

### Mapa não carrega
- Verificar se Leaflet CSS está importado
- Verificar console para erros do Leaflet
- Certificar que MapContainer tem altura definida

## Referências
- [Leaflet Docs](https://leafletjs.com/reference.html)
- [React-Leaflet Docs](https://react-leaflet.js.org/)
- [Nominatim API](https://nominatim.org/release-docs/latest/api/Overview/)
- [OpenStreetMap](https://www.openstreetmap.org/)
