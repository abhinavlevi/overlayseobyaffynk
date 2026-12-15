export interface ScoreSet {
  trad: number;
  aeo: number;
  geo: number;
}

export interface NodeData {
  id: number;
  selector: string;
  name: string;
  original: string;
  current: string;
  optimized: boolean;
  originalScores: ScoreSet;
  variantScores: {
    technical: ScoreSet;
    professional: ScoreSet;
    conversational: ScoreSet;
  };
  variants: {
    technical: string;
    professional: string;
    conversational: string;
  };
  diagnostics: {
    original: string;
    optimized: string;
  };
}

export interface ScrapedStats {
  linksCount: number;
  imagesCount: number;
  missingAltCount: number;
  h1Count: number;
  h2Count: number;
  textWordCount: number;
  title: string;
  metaDescription: string;
  canonicalUrl: string;
  robotsMeta: string;
  schemaTypes: string[];
  openGraph: { title: string; description: string; image: string };
  twitterCard: string;
  hasViewport: boolean;
  hasCharset: boolean;
  internalLinks: number;
  externalLinks: number;
  h3Count: number;
  loadTime: number;
  pageSize: number;
  scores: ScoreSet;
}

export interface ToastInfo {
  id: number;
  message: string;
  type: 'success' | 'info' | 'warning' | 'undo';
}

export type ToneType = 'technical' | 'professional' | 'conversational';
export type PageKeyType = 'home' | 'product' | 'pricing' | 'docs' | 'external';
export type ViewModeType = 'surf' | 'audit';
export type SidebarTab = 'overview' | 'scores' | 'pagedata' | 'edit' | 'botview';
export type DeviceViewport = 'desktop' | 'tablet' | 'mobile';
