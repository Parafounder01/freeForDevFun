export interface ServiceEntry {
  name: string;
  url: string;
  description: string;
  freeTier: string;
  category: string;
}

export interface ServiceCategory {
  name: string;
  slug: string;
  description: string;
  services: ServiceEntry[];
}

export interface SearchResult {
  query: string;
  results: ServiceEntry[];
  total: number;
}
