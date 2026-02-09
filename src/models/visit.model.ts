export interface Visit {
  id: string;
  name: string;
  description: string;
  imagePath: string;
  date: Date;
  latitude: number;
  longitude: number;
  address?: string;
}