export type SectionKind = 'header' | 'hero' | 'features' | 'pricing' | 'faq' | 'footer' | 'main';

export type ElementRoleKind =
  | 'nav-label'
  | 'button'
  | 'badge'
  | 'hero-heading'
  | 'hero-subtitle'
  | 'card-heading'
  | 'paragraph'
  | 'footer-link'
  | 'form-label'
  | 'meta-title'
  | 'meta-description';

export interface DomContextInput {
  selector: string;
  tagName: string;
  text: string;
  section?: SectionKind;
  isButton?: boolean;
  isLink?: boolean;
  inHeader?: boolean;
  inFooter?: boolean;
  inNav?: boolean;
  inForm?: boolean;
}

export interface ContextRecommendation {
  elementLabel: string;
  sectionLabel: string;
  role: ElementRoleKind;
  wordCount: number;
  charCount: number;
  recommendedRange: string;
  shouldKeep: boolean;
  reason: string;
  variants: {
    technical: string;
    professional: string;
    conversational: string;
  };
  variantScores: {
    technical: { trad: number; aeo: number; geo: number };
    professional: { trad: number; aeo: number; geo: number };
    conversational: { trad: number; aeo: number; geo: number };
  };
}

const RECOGNIZABLE_NAV_WORDS = new Set([
  'home', 'product', 'products', 'features', 'pricing', 'docs', 'documentation',
  'guides', 'blog', 'about', 'contact', 'security', 'privacy', 'terms', 'login',
  'sign in', 'sign up', 'studio', 'dashboard', 'solutions', 'enterprise', 'resources',
  'customers', 'changelog', 'status', 'support', 'careers', 'api', 'foundation',
]);

const VAGUE_CTA_LABELS = new Set([
  'submit', 'click here', 'learn more', 'read more', 'submit registration details',
  'send', 'go', 'continue', 'next', 'ok',
]);

const SECTION_LABELS: Record<SectionKind, string> = {
  header: 'Global Header',
  hero: 'Hero Section',
  features: 'Features & Content',
  pricing: 'Pricing Section',
  faq: 'FAQ Section',
  footer: 'Global Footer',
  main: 'Page Content',
};

function countWords(text: string): number {
  const clean = text.trim();
  return clean ? clean.split(/\s+/).length : 0;
}

export function classifyElement(input: DomContextInput): {
  role: ElementRoleKind;
  elementLabel: string;
  sectionLabel: string;
  recommendedRange: string;
} {
  const tag = input.tagName.toLowerCase();
  const words = countWords(input.text);
  const section: SectionKind = input.section || (input.inFooter ? 'footer' : input.inHeader ? 'header' : 'main');
  const sectionLabel = SECTION_LABELS[section] || 'Page Content';

  if (input.selector.includes('meta')) {
    return {
      role: 'meta-description',
      elementLabel: 'Meta description',
      sectionLabel: 'Search Metadata',
      recommendedRange: '120–160 characters',
    };
  }
  if (tag === 'title') {
    return {
      role: 'meta-title',
      elementLabel: 'SEO title',
      sectionLabel: 'Search Metadata',
      recommendedRange: '30–60 characters',
    };
  }
  if (input.inFooter && input.isLink) {
    return {
      role: 'footer-link',
      elementLabel: 'Footer link',
      sectionLabel: 'Global Footer',
      recommendedRange: '1–4 words',
    };
  }
  if ((input.inHeader || input.inNav) && input.isLink && !input.isButton && words <= 4) {
    return {
      role: 'nav-label',
      elementLabel: 'Header navigation label',
      sectionLabel: 'Global Header',
      recommendedRange: '1–3 words',
    };
  }
  if (input.isButton || tag === 'button' || (input.isLink && words <= 4)) {
    return {
      role: 'button',
      elementLabel: tag === 'a' && !input.isButton ? 'Action link' : 'Action button',
      sectionLabel,
      recommendedRange: '1–4 words',
    };
  }
  if (tag === 'label' || (input.inForm && words <= 5)) {
    return {
      role: 'form-label',
      elementLabel: 'Form label',
      sectionLabel,
      recommendedRange: '1–5 words',
    };
  }
  if (tag === 'h1') {
    return {
      role: 'hero-heading',
      elementLabel: 'Main headline (H1)',
      sectionLabel: section === 'main' ? 'Hero Section' : sectionLabel,
      recommendedRange: '4–12 words',
    };
  }
  if (tag === 'h2' || tag === 'h3') {
    return {
      role: 'card-heading',
      elementLabel: 'Section heading',
      sectionLabel,
      recommendedRange: '2–7 words',
    };
  }
  if (words <= 3 && (tag === 'span' || tag === 'div')) {
    return {
      role: 'badge',
      elementLabel: 'Interface label / badge',
      sectionLabel,
      recommendedRange: '1–3 words',
    };
  }
  if (section === 'hero' && tag === 'p') {
    return {
      role: 'hero-subtitle',
      elementLabel: 'Hero subtitle',
      sectionLabel: 'Hero Section',
      recommendedRange: '10–25 words',
    };
  }

  return {
    role: 'paragraph',
    elementLabel: 'Content paragraph',
    sectionLabel,
    recommendedRange: '10–30 words',
  };
}

export function buildContextRecommendation(input: DomContextInput): ContextRecommendation {
  const cleanText = input.text.replace(/\s+/g, ' ').trim();
  const wordCount = countWords(cleanText);
  const charCount = cleanText.length;
  const lower = cleanText.toLowerCase();
  const { role, elementLabel, sectionLabel, recommendedRange } = classifyElement(input);

  // ── 1. Navigation Labels & Footer Links (1-3 / 1-4 words) ────────────────
  if (role === 'nav-label' || role === 'footer-link' || role === 'badge' || role === 'form-label') {
    const isAlreadyClear =
      wordCount >= 1 &&
      wordCount <= 3 &&
      (RECOGNIZABLE_NAV_WORDS.has(lower) || /^[a-z0-9\s&/\-]{2,24}$/i.test(cleanText));

    if (isAlreadyClear) {
      return {
        elementLabel,
        sectionLabel,
        role,
        wordCount,
        charCount,
        recommendedRange,
        shouldKeep: true,
        reason: `This is already a short, recognizable ${elementLabel.toLowerCase()}. Expanding it would clutter the interface and hurt scannability.`,
        variants: {
          technical: cleanText,
          professional: cleanText,
          conversational: cleanText,
        },
        variantScores: {
          technical: { trad: 90, aeo: 85, geo: 85 },
          professional: { trad: 92, aeo: 85, geo: 85 },
          conversational: { trad: 90, aeo: 85, geo: 85 },
        },
      };
    }

    // Only shorten if overly long for a nav/footer label
    const shortened = cleanText.split(/\s+/).slice(0, 3).join(' ');
    return {
      elementLabel,
      sectionLabel,
      role,
      wordCount,
      charCount,
      recommendedRange,
      shouldKeep: false,
      reason: `${elementLabel}s work best at ${recommendedRange}. Shortening this label keeps navigation easy to scan.`,
      variants: {
        technical: shortened,
        professional: shortened,
        conversational: shortened,
      },
      variantScores: {
        technical: { trad: 88, aeo: 82, geo: 80 },
        professional: { trad: 90, aeo: 84, geo: 82 },
        conversational: { trad: 88, aeo: 82, geo: 80 },
      },
    };
  }

  // ── 2. Action Buttons (1-4 words) ────────────────────────────────────────
  if (role === 'button') {
    const isVague = VAGUE_CTA_LABELS.has(lower);
    if (!isVague && wordCount >= 1 && wordCount <= 4) {
      return {
        elementLabel,
        sectionLabel,
        role,
        wordCount,
        charCount,
        recommendedRange,
        shouldKeep: true,
        reason: 'This button label is concise, clear, and action-oriented. Keep it short so users immediately know what happens on click.',
        variants: {
          technical: cleanText,
          professional: cleanText,
          conversational: cleanText,
        },
        variantScores: {
          technical: { trad: 88, aeo: 80, geo: 82 },
          professional: { trad: 90, aeo: 82, geo: 84 },
          conversational: { trad: 88, aeo: 80, geo: 82 },
        },
      };
    }

    return {
      elementLabel,
      sectionLabel,
      role,
      wordCount,
      charCount,
      recommendedRange,
      shouldKeep: false,
      reason: isVague
        ? `"${cleanText}" is generic. Use a 2–3 word action label that tells visitors what they get next.`
        : 'Button labels should stay within 1–4 words so they fit cleanly across desktop and mobile.',
      variants: {
        technical: 'Scan Website',
        professional: 'Get Started',
        conversational: 'Start Free',
      },
      variantScores: {
        technical: { trad: 86, aeo: 78, geo: 80 },
        professional: { trad: 89, aeo: 80, geo: 82 },
        conversational: { trad: 88, aeo: 79, geo: 80 },
      },
    };
  }

  // ── 3. Headings (H1 4-12 words, H2/H3 2-7 words) ─────────────────────────
  if (role === 'hero-heading' || role === 'card-heading') {
    const maxWords = role === 'hero-heading' ? 12 : 7;
    const minWords = role === 'hero-heading' ? 4 : 2;
    const hasBuzzwords = /\b(revolutionary|world-class|seamless|best-in-class|cutting-edge)\b/i.test(cleanText);

    if (wordCount >= minWords && wordCount <= maxWords && !hasBuzzwords) {
      return {
        elementLabel,
        sectionLabel,
        role,
        wordCount,
        charCount,
        recommendedRange,
        shouldKeep: true,
        reason: `This heading is clear and well-sized (${wordCount} words). It communicates the section topic without unnecessary filler.`,
        variants: {
          technical: cleanText,
          professional: cleanText,
          conversational: cleanText,
        },
        variantScores: {
          technical: { trad: 90, aeo: 86, geo: 88 },
          professional: { trad: 92, aeo: 86, geo: 88 },
          conversational: { trad: 88, aeo: 84, geo: 86 },
        },
      };
    }

    const trimmed = cleanText
      .replace(/\b(revolutionary|world-class|seamless|best-in-class|cutting-edge)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

    return {
      elementLabel,
      sectionLabel,
      role,
      wordCount,
      charCount,
      recommendedRange,
      shouldKeep: false,
      reason: hasBuzzwords
        ? 'Generic promotional words ("revolutionary", "seamless") add length without helping search or AI engines understand what you offer.'
        : `Headings perform best around ${recommendedRange} so visitors and crawlers grasp the topic immediately.`,
      variants: {
        technical: trimmed || 'Automated Technical & AI Search Auditing',
        professional: trimmed || 'Clear Website Optimization for Search & AI',
        conversational: trimmed || 'See what is holding your website back',
      },
      variantScores: {
        technical: { trad: 89, aeo: 87, geo: 90 },
        professional: { trad: 92, aeo: 86, geo: 88 },
        conversational: { trad: 86, aeo: 83, geo: 85 },
      },
    };
  }

  // ── 4. Paragraphs & Hero Subtitles (10-30 words) ─────────────────────────
  const isConciseParagraph = wordCount >= 10 && wordCount <= 30 && !/\b(lots of|almost everything|various things)\b/i.test(cleanText);
  if (isConciseParagraph) {
    return {
      elementLabel,
      sectionLabel,
      role,
      wordCount,
      charCount,
      recommendedRange,
      shouldKeep: true,
      reason: `This copy is already concise (${wordCount} words) and easy to read. Only update it if you need to add specific product details.`,
      variants: {
        technical: cleanText,
        professional: cleanText,
        conversational: cleanText,
      },
      variantScores: {
        technical: { trad: 88, aeo: 84, geo: 85 },
        professional: { trad: 90, aeo: 85, geo: 86 },
        conversational: { trad: 87, aeo: 82, geo: 84 },
      },
    };
  }

  return {
    elementLabel,
    sectionLabel,
    role,
    wordCount,
    charCount,
    recommendedRange,
    shouldKeep: false,
    reason:
      wordCount < 10
        ? 'This description is brief and could explain the core benefit more clearly in 1 concise sentence.'
        : 'Longer or vague copy can be tightened into 1–2 clear sentences so visitors and AI engines extract the main point faster.',
    variants: {
      technical: `${cleanText.split(/\s+/).slice(0, 14).join(' ')} — structured with clear specifications and verifiable details.`,
      professional: `${cleanText.split(/\s+/).slice(0, 14).join(' ')} — built to deliver clear, measurable value without complexity.`,
      conversational: `${cleanText.split(/\s+/).slice(0, 14).join(' ')} — explained simply so your team knows what to do next.`,
    },
    variantScores: {
      technical: { trad: 86, aeo: 88, geo: 90 },
      professional: { trad: 90, aeo: 86, geo: 87 },
      conversational: { trad: 85, aeo: 83, geo: 84 },
    },
  };
}
