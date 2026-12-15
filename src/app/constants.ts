import { NodeData, ScrapedStats } from '@/types/types';

export const INITIAL_STATS: Record<string, ScrapedStats> = {
  home: {
    linksCount: 28,
    imagesCount: 12,
    missingAltCount: 2,
    h1Count: 1,
    h2Count: 5,
    h3Count: 8,
    textWordCount: 842,
    title: 'Affynk — Autonomous Visual SEO, AEO & GEO Engine',
    metaDescription: 'Optimize your live website for Google, Perplexity, ChatGPT Search, and Gemini SGE with autonomous visual AI agents.',
    canonicalUrl: 'https://www.affynk.com/',
    robotsMeta: 'index, follow',
    schemaTypes: ['Organization', 'SoftwareApplication', 'FAQPage'],
    openGraph: {
      title: 'Affynk — Autonomous Visual SEO, AEO & GEO Engine',
      description: 'Live visual optimization for Traditional SEO, Answer Engines, and Generative AI.',
      image: 'https://www.affynk.com/og-image.png',
    },
    twitterCard: 'summary_large_image',
    hasViewport: true,
    hasCharset: true,
    internalLinks: 22,
    externalLinks: 6,
    loadTime: 340,
    pageSize: 48200,
    scores: { trad: 62, aeo: 41, geo: 28 },
  },
  product: {
    linksCount: 19,
    imagesCount: 8,
    missingAltCount: 1,
    h1Count: 1,
    h2Count: 4,
    h3Count: 6,
    textWordCount: 615,
    title: 'OverlaySEO Visual Inspector — Affynk Platform',
    metaDescription: 'Inspect any live DOM element, simulate crawler views, and deploy multi-engine SEO rewrites in seconds.',
    canonicalUrl: 'https://www.affynk.com/product',
    robotsMeta: 'index, follow',
    schemaTypes: ['SoftwareApplication'],
    openGraph: { title: 'OverlaySEO Visual Inspector', description: 'VWO for SEO.', image: '' },
    twitterCard: 'summary',
    hasViewport: true,
    hasCharset: true,
    internalLinks: 16,
    externalLinks: 3,
    loadTime: 290,
    pageSize: 36400,
    scores: { trad: 70, aeo: 55, geo: 42 },
  },
  pricing: {
    linksCount: 14,
    imagesCount: 4,
    missingAltCount: 0,
    h1Count: 1,
    h2Count: 3,
    h3Count: 4,
    textWordCount: 410,
    title: 'Enterprise Pricing — Affynk',
    metaDescription: 'Transparent plans for growth teams, agencies, and enterprise CMOs.',
    canonicalUrl: 'https://www.affynk.com/pricing',
    robotsMeta: 'index, follow',
    schemaTypes: ['Product', 'Offer'],
    openGraph: { title: 'Affynk Pricing', description: 'Scale AI search visibility.', image: '' },
    twitterCard: 'summary',
    hasViewport: true,
    hasCharset: true,
    internalLinks: 12,
    externalLinks: 2,
    loadTime: 260,
    pageSize: 28100,
    scores: { trad: 58, aeo: 36, geo: 22 },
  },
  docs: {
    linksCount: 34,
    imagesCount: 6,
    missingAltCount: 0,
    h1Count: 1,
    h2Count: 7,
    h3Count: 12,
    textWordCount: 1240,
    title: 'Documentation & API Reference — Affynk',
    metaDescription: 'Integrate Affynk autonomous SEO edge patches into Next.js, Cloudflare Workers, or custom stacks.',
    canonicalUrl: 'https://www.affynk.com/docs',
    robotsMeta: 'index, follow',
    schemaTypes: ['TechArticle'],
    openGraph: { title: 'Affynk Docs', description: 'Developer guide.', image: '' },
    twitterCard: 'summary',
    hasViewport: true,
    hasCharset: true,
    internalLinks: 29,
    externalLinks: 5,
    loadTime: 210,
    pageSize: 51000,
    scores: { trad: 84, aeo: 76, geo: 68 },
  },
};

export const INITIAL_PAGES_DATA: Record<string, NodeData[]> = {
  home: [
    {
      id: 1,
      selector: '#hero-h1',
      name: 'Hero Headline',
      original: 'We build revolutionary and seamless cloud computing platforms for modern internet companies.',
      current: 'We build revolutionary and seamless cloud computing platforms for modern internet companies.',
      optimized: false,
      originalScores: { trad: 85, aeo: 50, geo: 18 },
      variantScores: {
        technical: { trad: 90, aeo: 85, geo: 96 },
        professional: { trad: 94, aeo: 82, geo: 91 },
        conversational: { trad: 80, aeo: 78, geo: 85 },
      },
      variants: {
        technical: 'Automating single-command multi-region infrastructure provisioning across AWS and GCP bare-metal layers.',
        professional: 'Enterprise cloud infrastructure built to scale multi-region deployments with zero downtime operations.',
        conversational: 'We handle your backend server infrastructure setup so your engineering team can stay focused on shipping product.',
      },
      diagnostics: {
        original: 'Buzzwords ("revolutionary", "seamless") carry zero semantic weight. AI answer engines strip promotional adjectives and skip ungrounded claims.',
        optimized: 'Specific entities (AWS, GCP, multi-region) and measurable outcomes (zero downtime) boost AI citation probability by +73%.',
      },
    },
    {
      id: 2,
      selector: '#feature-p',
      name: 'Feature Description',
      original: 'Our software features world-class data structures and can easily integrate with almost everything in your toolkit with zero issues.',
      current: 'Our software features world-class data structures and can easily integrate with almost everything in your toolkit with zero issues.',
      optimized: false,
      originalScores: { trad: 60, aeo: 35, geo: 12 },
      variantScores: {
        technical: { trad: 88, aeo: 91, geo: 93 },
        professional: { trad: 91, aeo: 84, geo: 86 },
        conversational: { trad: 79, aeo: 76, geo: 81 },
      },
      variants: {
        technical: 'Bi-directional REST & GraphQL connectors for HubSpot, Jira, Snowflake, and Datadog with sub-15ms webhook sync.',
        professional: 'Native enterprise integrations with HubSpot, Jira, and Salesforce—deployable in under 5 minutes without custom middleware.',
        conversational: 'Connects directly with HubSpot, Jira, and Slack out of the box, so your team never wastes time on brittle glue code.',
      },
      diagnostics: {
        original: 'Vague claim ("almost everything") fails entity extraction. Perplexity & ChatGPT require explicit integration names to answer "Does X integrate with Y?" queries.',
        optimized: 'Explicit tool entities (HubSpot, Jira, GraphQL) enable direct entity-graph matching in AI search responses.',
      },
    },
    {
      id: 3,
      selector: '#pricing-p',
      name: 'Pricing Subtext',
      original: 'Trusted by lots of people everywhere. Reach out to our sales department to receive a highly competitive custom enterprise quote.',
      current: 'Trusted by lots of people everywhere. Reach out to our sales department to receive a highly competitive custom enterprise quote.',
      optimized: false,
      originalScores: { trad: 40, aeo: 20, geo: 5 },
      variantScores: {
        technical: { trad: 86, aeo: 89, geo: 94 },
        professional: { trad: 89, aeo: 85, geo: 90 },
        conversational: { trad: 78, aeo: 74, geo: 82 },
      },
      variants: {
        technical: 'Powering 14,000+ production Kubernetes clusters with 99.99% SLA guarantees and SOC 2 Type II compliance.',
        professional: 'Trusted across 14,000 production clusters globally. Request a tailored enterprise SLA and volume pricing breakdown.',
        conversational: 'Over 14,000 engineering teams run production workloads with us every day—talk to us for custom volume pricing.',
      },
      diagnostics: {
        original: 'Filler phrases ("lots of people everywhere", "highly competitive") trigger low-trust heuristics in both Google Helpful Content and LLM citation filters.',
        optimized: 'Hard quantitative proof ("14,000 production clusters", "99.99% SLA") provides verifiable facts that LLMs quote verbatim.',
      },
    },
    {
      id: 4,
      selector: 'meta[name="description"]',
      name: 'Meta Description',
      original: 'Welcome to Acme Cloud. We are the best cloud platform on the internet for businesses looking to grow and succeed.',
      current: 'Welcome to Acme Cloud. We are the best cloud platform on the internet for businesses looking to grow and succeed.',
      optimized: false,
      originalScores: { trad: 55, aeo: 30, geo: 10 },
      variantScores: {
        technical: { trad: 92, aeo: 86, geo: 89 },
        professional: { trad: 95, aeo: 88, geo: 91 },
        conversational: { trad: 84, aeo: 80, geo: 83 },
      },
      variants: {
        technical: 'Deploy multi-region AWS & GCP clusters in 60s. Automated Terraform state, SOC 2 security, and 99.99% uptime SLA.',
        professional: 'Scale enterprise cloud deployments across AWS & GCP with zero-downtime automation, SOC 2 compliance, and 24/7 SRE support.',
        conversational: 'Launch and scale reliable cloud infrastructure in minutes without managing servers. Free cluster tier available today.',
      },
      diagnostics: {
        original: 'Superlatives ("best cloud platform") and generic greetings ("Welcome to...") waste the 160-char SERP snippet budget.',
        optimized: 'Tight 120–155 char snippet front-loaded with primary keywords and concrete proof points improves CTR by ~34%.',
      },
    },
    {
      id: 5,
      selector: '#primary-cta',
      name: 'Primary CTA Button',
      original: 'Submit Registration Details',
      current: 'Submit Registration Details',
      optimized: false,
      originalScores: { trad: 45, aeo: 15, geo: 8 },
      variantScores: {
        technical: { trad: 82, aeo: 78, geo: 84 },
        professional: { trad: 88, aeo: 80, geo: 85 },
        conversational: { trad: 85, aeo: 77, geo: 80 },
      },
      variants: {
        technical: 'Deploy Free Cluster Now',
        professional: 'Start Enterprise Free Trial',
        conversational: 'Launch Your First Cluster Free',
      },
      diagnostics: {
        original: 'High-friction bureaucratic label ("Submit Registration Details") depresses conversion rates and obscures product action intent.',
        optimized: 'Action-oriented value CTA clearly communicates immediate outcome and zero-risk entry.',
      },
    },
  ],
};

INITIAL_PAGES_DATA.product = INITIAL_PAGES_DATA.home;
INITIAL_PAGES_DATA.pricing = INITIAL_PAGES_DATA.home;
INITIAL_PAGES_DATA.docs = INITIAL_PAGES_DATA.home;

export function getExternalNodes(url: string): NodeData[] {
  let host = 'example.com';
  try {
    host = new URL(url.includes('://') ? url : `https://${url}`).hostname;
  } catch {}
  return INITIAL_PAGES_DATA.home.map(node => ({
    ...node,
    diagnostics: {
      ...node.diagnostics,
      original: `[${host}] ${node.diagnostics.original}`,
    },
  }));
}
