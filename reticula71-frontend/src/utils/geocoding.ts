/**
 * Utilidade para geocodificação de endereços
 * Usa a API Nominatim (OpenStreetMap) que é gratuita e não requer autenticação
 */

interface GeocodeResult {
  latitude: number;
  longitude: number;
  success: boolean;
  error?: string;
}

/**
 * Geocodifica um endereço em Salvador, BA
 * @param address - Endereço ou nome do local em Salvador
 * @returns Coordenadas (latitude, longitude) ou erro
 */
export async function geocodifyAddress(address: string): Promise<GeocodeResult> {
  try {
    // Adicionar "Salvador, Bahia, Brasil" ao endereço para melhor precisão
    const fullAddress = `${address}, Salvador, Bahia, Brasil`;
    
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullAddress)}&limit=1`,
      {
        headers: {
          'User-Agent': 'reticula71-App'
        }
      }
    );

    if (!response.ok) {
      throw new Error('Falha ao conectar com o serviço de localização');
    }

    const results = await response.json();

    if (!results || results.length === 0) {
      // Se não encontrar o endereço exato, tenta apenas com o nome
      const fallbackResponse = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
        {
          headers: {
            'User-Agent': 'reticula71-App'
          }
        }
      );

      const fallbackResults = await fallbackResponse.json();

      if (!fallbackResults || fallbackResults.length === 0) {
        return {
          latitude: 0,
          longitude: 0,
          success: false,
          error: `Endereço não encontrado: ${address}`
        };
      }

      const result = fallbackResults[0];
      return {
        latitude: parseFloat(result.lat),
        longitude: parseFloat(result.lon),
        success: true
      };
    }

    const result = results[0];
    return {
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      success: true
    };
  } catch (error) {
    console.error('Erro ao geocodificar endereço:', error);
    return {
      latitude: 0,
      longitude: 0,
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    };
  }
}

/**
 * Geocodifica múltiplos endereços em paralelo
 * @param addresses - Array de endereços
 * @returns Array de resultados
 */
export async function geocodifyAddresses(addresses: string[]): Promise<GeocodeResult[]> {
  const results = await Promise.all(
    addresses.map(address => geocodifyAddress(address))
  );
  return results;
}

/**
 * Coordenadas padrão de bairros em Salvador
 * Usado como fallback se a geocodificação falhar
 */
export const SALVADOR_NEIGHBORHOODS: Record<string, [number, number]> = {
  'Pelourinho': [-12.9714, -38.5369],
  'Centro': [-12.9749, -38.5117],
  'Barra': [-13.0010, -38.5333],
  'Rio Vermelho': [-13.0050, -38.5010],
  'Itapuã': [-12.9540, -38.3640],
  'Pituba': [-13.0000, -38.4500],
  'Ondina': [-13.0075, -38.4825],
  'Cidade Baixa': [-12.9789, -38.5091],
  'Liberdade': [-12.9688, -38.4925],
  'Cajazeiras': [-12.8920, -38.5810],
  'Espaço Cultural da Barroquinha': [-12.9789, -38.5091],
  'Centro de Convenções': [-12.9644, -38.5014]
};

/**
 * Tenta obter coordenadas de um bairro conhecido em Salvador
 * @param neighborhood - Nome do bairro
 * @returns Coordenadas ou null
 */
export function getNeighborhoodCoordinates(neighborhood: string): [number, number] | null {
  // Tentar busca exata
  if (SALVADOR_NEIGHBORHOODS[neighborhood]) {
    return SALVADOR_NEIGHBORHOODS[neighborhood];
  }

  // Tentar busca case-insensitive
  for (const [key, coords] of Object.entries(SALVADOR_NEIGHBORHOODS)) {
    if (key.toLowerCase().includes(neighborhood.toLowerCase()) || 
        neighborhood.toLowerCase().includes(key.toLowerCase())) {
      return coords;
    }
  }

  return null;
}
