import { appEnv } from '../config/env';
import { MapRegion, PlaceSuggestion } from '../types/place';

type KakaoKeywordDocument = {
  id: string;
  place_name: string;
  address_name: string;
  road_address_name: string;
  x: string;
  y: string;
};

type KakaoKeywordResponse = {
  documents: KakaoKeywordDocument[];
};

const NEARBY_CATEGORY_QUERY = /맛집|음식점|식당|카페|커피|편의점|마트|슈퍼|약국|병원|주유소|주차장/;

async function requestPlaces(params: URLSearchParams): Promise<PlaceSuggestion[]> {
  try {
    const response = await fetch(`https://dapi.kakao.com/v2/local/search/keyword.json?${params.toString()}`, {
      headers: {
        Authorization: `KakaoAK ${appEnv.kakaoRestApiKey}`,
        KA: 'sdk/1.0 os/web origin/http://localhost:8081',
      },
    });

    if (!response.ok) return [];
    const data = await response.json() as KakaoKeywordResponse;

    return data.documents
      .map((place) => ({
        id: place.id,
        name: place.place_name,
        address: place.address_name,
        roadAddress: place.road_address_name,
        latitude: Number(place.y),
        longitude: Number(place.x),
      }))
      .filter((place) => Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
  } catch {
    return [];
  }
}

export async function searchPlaces(query: string, region: MapRegion): Promise<PlaceSuggestion[]> {
  const trimmedQuery = query.trim();
  if (!trimmedQuery || !appEnv.kakaoRestApiKey) return [];

  const params = new URLSearchParams({ query: trimmedQuery, size: '7' });
  if (NEARBY_CATEGORY_QUERY.test(trimmedQuery)) {
    params.set('x', String(region.longitude));
    params.set('y', String(region.latitude));
    params.set('radius', String(Math.min(Math.max((region.latitudeDelta ?? 0.15) * 70000, 1000), 20000)));
    params.set('sort', 'distance');
  }

  return requestPlaces(params);
}

export async function searchNearbyPlaces(query: string, region: MapRegion): Promise<PlaceSuggestion[]> {
  return searchPlaces(query, region);
}

export async function searchNearbyBusStops(latitude: number, longitude: number): Promise<PlaceSuggestion[]> {
  if (!appEnv.kakaoRestApiKey) return [];

  return requestPlaces(new URLSearchParams({
    query: '버스정류장',
    x: String(longitude),
    y: String(latitude),
    radius: '200',
    size: '15',
    sort: 'distance',
  }));
}