export interface SelectedLocation {
  lat: number;
  lng: number;
}

export interface LocationSelectedMessage {
  type: "LOCATION_SELECTED";
  latitude: number;
  longitude: number;
}

export const DEFAULT_LAT = 36.4995;
export const DEFAULT_LNG = 8.784;
