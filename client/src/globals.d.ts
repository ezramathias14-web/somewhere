declare module "*.css";
declare module "*.jpg";
declare module "*.png";

declare module "*map-helpers.mjs" {
  export interface PlaceRefLike {
    label: string;
    venue?: string;
    address?: string;
    locality?: string;
    region?: string;
    country?: string;
    lat?: number;
    lng?: number;
  }
  export function mapsSearchUrl(place: PlaceRefLike): string | null;
  export function mapsDirectionsUrl(
    destination: PlaceRefLike,
    options?: { travelmode?: "driving" | "walking" | "bicycling" | "transit" },
  ): string | null;
}
