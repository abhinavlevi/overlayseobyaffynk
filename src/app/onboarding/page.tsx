'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  Globe,
  HelpCircle,
  Layers,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  X,
} from 'lucide-react';
import { AffynkLogo } from '@/components/AffynkLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ScoreRing, StatusBadge } from '@/components/ui/DesignSystem';
import { CustomSelect, CharCount } from '@/components/ui/FormControls';
import { LiveStatusPill } from '@/components/ui/LiveStatusPill';
import { readNdjsonStream } from '@/lib/streaming/readNdjsonStream';
import { cleanText, cleanUrlInput, INPUT_LIMITS } from '@/lib/security/sanitizeInput';
import { calculateAIReadiness, type ReadinessAssessment } from '@/lib/readiness/score';
import { DomainVerificationCard } from '@/components/onboarding/DomainVerificationCard';

const MARKET_OPTIONS = [
  { value: 'US', label: 'United States', hint: 'North America · EN' },
  { value: 'GB', label: 'United Kingdom', hint: 'Europe · EN' },
  { value: 'IN', label: 'India', hint: 'South Asia · EN/HI' },
  { value: 'CA', label: 'Canada', hint: 'North America · EN/FR' },
  { value: 'AU', label: 'Australia', hint: 'APAC · EN' },
  { value: 'DE', label: 'Germany', hint: 'Europe · DE' },
  { value: 'FR', label: 'France', hint: 'Europe · FR' },
  { value: 'SG', label: 'Singapore', hint: 'APAC · EN' },
  { value: 'AE', label: 'United Arab Emirates', hint: 'MENA · EN/AR' },
  { value: 'NL', label: 'Netherlands', hint: 'Europe · NL' },
  { value: 'ES', label: 'Spain', hint: 'Europe · ES' },
  { value: 'BR', label: 'Brazil', hint: 'LATAM · PT' },
  { value: 'JP', label: 'Japan', hint: 'APAC · JA' },
  { value: 'GLOBAL', label: 'Global / Worldwide', hint: 'Multi-region' },
];

const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'hi', label: 'Hindi' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'nl', label: 'Dutch' },
  { value: 'it', label: 'Italian' },
  { value: 'ja', label: 'Japanese' },
  { value: 'ar', label: 'Arabic' },
];

const STEP_LABELS = [
  'Website',
  'Business',
  'Audience',
  'Brand Voice',
  'Goals',
  'Topics',
];

const INDUSTRY_SUGGESTIONS = [
  'B2B SaaS & Cloud Software',
  'E-Commerce & Retail',
  'Marketing & SEO Agency',
  'Developer Tools & Infrastructure',
  'Fintech & Financial Services',
  'Education & Knowledge',
  'Healthcare & Wellness',
  'Local & Professional Services',
];

const TONE_OPTIONS = [
  { id: 'professional', label: 'Professional', desc: 'Clear, credible, and business-ready.' },
  { id: 'friendly', label: 'Friendly', desc: 'Warm, approachable, and helpful.' },
  { id: 'conversational', label: 'Conversational', desc: 'Natural, human, and easy to read.' },
  { id: 'authoritative', label: 'Authoritative', desc: 'Confident, backed by expertise.' },
  { id: 'premium', label: 'Premium', desc: 'Refined, intentional, and high-craft.' },
  { id: 'educational', label: 'Educational', desc: 'Explains concepts clearly step by step.' },
  { id: 'persuasive', label: 'Persuasive', desc: 'Outcome-driven and action-oriented.' },
  { id: 'minimal', label: 'Minimal', desc: 'Concise, direct, zero fluff.' },
];

const GOAL_OPTIONS = [
  'Improve Google rankings',
  'Get discovered by AI search',
  'Increase organic traffic',
  'Generate more leads',
  'Improve website content',
  'Build topical authority',
  'Improve technical SEO',
  'Reach new markets',
];

const DISCOVERY_STAGES = [
  { title: 'Connecting to your website', detail: 'Verifying HTTPS response and live HTML availability.' },
  { title: 'Discovering important pages', detail: 'Checking sitemap.xml and internal navigation links.' },
  { title: 'Understanding navigation and sections', detail: 'Mapping headers, hero blocks, content sections, and footers.' },
  { title: 'Reading your content', detail: 'Inspecting titles, headings, metadata, and word depth.' },
  { title: 'Identifying your niche and topics', detail: 'Extracting core themes and semantic entities.' },
  { title: 'Understanding your brand voice', detail: 'Aligning live copy signals with your chosen tone.' },
  { title: 'Building your website knowledge', detail: 'Structuring page context for recommendations.' },
  { title: 'Preparing your first analysis', detail: 'Calculating Traditional SEO, AEO, GEO, and AI Readiness.' },
];

function getVoicePreview(tone: string, length: 'short' | 'balanced' | 'detailed', brandName: string): string {
  const brand = brandName.trim() || 'Your brand';
  const baseByTone: Record<string, Record<'short' | 'balanced' | 'detailed', string>> = {
    professional: {
      short: `${brand} helps teams improve search visibility with clear, structured recommendations.`,
      balanced: `${brand} gives growing teams a clear view of how search engines and AI assistants interpret every page, turning technical findings into practical next steps.`,
      detailed: `${brand} brings together technical site audits, content clarity, and AI search readiness in one structured workspace. Every recommendation explains why it matters, where it applies, and how to ship improvements confidently.`,
    },
    friendly: {
      short: `${brand} makes it simple to help more people find your website.`,
      balanced: `${brand} takes the guesswork out of SEO and AI search. See what is working on your site today and get friendly, plain-English steps to grow.`,
      detailed: `Growing online should not feel like decoding a manual. ${brand} walks through your website with you, highlights quick wins in plain language, and helps your team publish clearer pages your visitors will love.`,
    },
    conversational: {
      short: `${brand} shows you why your pages rank, and what to tweak next.`,
      balanced: `Wondering why your best pages aren't showing up in search or AI answers? ${brand} looks at your site like a real reader and tells you exactly what to sharpen.`,
      detailed: `Most SEO tools throw spreadsheets at you and wish you luck. ${brand} actually reads your pages, learns who you're talking to, and gives you practical suggestions you can ship in minutes.`,
    },
    authoritative: {
      short: `${brand} delivers precision search intelligence across traditional and AI engines.`,
      balanced: `${brand} establishes a verifiable technical and semantic foundation for your domain, ensuring search crawlers and generative engines cite your expertise accurately.`,
      detailed: `Modern search visibility requires structural rigor. ${brand} audits crawlability, entity relationships, schema integrity, and answer-engine extractability so your domain commands durable authority across search and AI discovery.`,
    },
    premium: {
      short: `${brand} refines every page for effortless discovery.`,
      balanced: `${brand} pairs quiet precision with deep site intelligence, helping discerning teams present clearer, higher-converting pages across search and AI.`,
      detailed: `Every word on your site shapes how customers and intelligent systems perceive your craft. ${brand} evaluates structure, clarity, and positioning with restraint, guiding thoughtful improvements that elevate your entire digital presence.`,
    },
    educational: {
      short: `${brand} explains what search engines see on your site and how to improve it.`,
      balanced: `${brand} breaks down each page's structure, metadata, and topic coverage, explaining what each signal means so your team learns while improving rankings.`,
      detailed: `Great optimization starts with understanding. ${brand} inspects how crawlers and answer engines read your headings, summaries, and links, then walks you through each improvement with clear context and examples.`,
    },
    persuasive: {
      short: `Turn more searchers into customers with ${brand}.`,
      balanced: `Stop losing high-intent buyers to unclear pages. ${brand} pinpoints the exact copy and structural fixes that lift visibility and drive qualified leads.`,
      detailed: `Every unanswered question or missing summary costs you qualified traffic. ${brand} identifies your highest-leverage pages, sharpens your value proposition for both Google and AI search, and accelerates measurable growth.`,
    },
    minimal: {
      short: `${brand}: clearer pages, stronger search visibility.`,
      balanced: `${brand} audits your site, surfaces what matters, and guides concise improvements across search and AI.`,
      detailed: `No noise. ${brand} maps your site structure, verifies technical health, and delivers focused recommendations tailored to your goals.`,
    },
  };
  return (baseByTone[tone] || baseByTone.professional)[length];
}

export default function OnboardingPage() {
  const [step, setStep] = useState(0); // 0=Welcome, 1..6=Guided, 7=Discovery, 8=Readiness Reveal
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [userFirstName, setUserFirstName] = useState('');

  // Mandatory Basic Details (cannot skip)
  const [fullName, setFullName] = useState('');
  const [workspaceName, setWorkspaceName] = useState('');
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [basicSaved, setBasicSaved] = useState(false);
  const [verificationToken, setVerificationToken] = useState('');
  const [domainVerified, setDomainVerified] = useState(false);
  const [skipping, setSkipping] = useState(false);

  // Step 1: Website
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [websiteName, setWebsiteName] = useState('');
  const [primaryCountry, setPrimaryCountry] = useState('US');
  const [primaryLanguage, setPrimaryLanguage] = useState('en');
  const [validatingSite, setValidatingSite] = useState(false);
  const [verifyProgress, setVerifyProgress] = useState('');
  const [discoveryProgress, setDiscoveryProgress] = useState('');
  const [siteError, setSiteError] = useState<string | null>(null);
  const [siteWarning, setSiteWarning] = useState<string | null>(null);
  const [platformSupported, setPlatformSupported] = useState<boolean>(true);
  const [platformRequested, setPlatformRequested] = useState<boolean>(false);
  const [requestingPlatform, setRequestingPlatform] = useState<boolean>(false);
  const [savingStep, setSavingStep] = useState<boolean>(false);
  const [siteValidated, setSiteValidated] = useState(false);
  const [sitePreview, setSitePreview] = useState<{
    domain: string;
    siteTitle: string;
    faviconUrl: string;
    detectedPlatform: string;
  } | null>(null);

  // Step 2: Business
  const [businessDescription, setBusinessDescription] = useState('');
  const [niche, setNiche] = useState('');
  const [offerings, setOfferings] = useState('');
  const [differentiators, setDifferentiators] = useState('');
  const [inferredBusiness, setInferredBusiness] = useState(false);

  // Step 3: Audience
  const [primaryAudience, setPrimaryAudience] = useState('');
  const [targetLocations, setTargetLocations] = useState('United States, Global');
  const [customerProblem, setCustomerProblem] = useState('');
  const [customerType, setCustomerType] = useState<'individuals' | 'businesses' | 'both'>('businesses');
  const [inferredAudienceFlag, setInferredAudienceFlag] = useState(false);

  // Step 4: Brand Voice
  const [toneStyles, setToneStyles] = useState<string[]>(['professional']);
  const [contentLength, setContentLength] = useState<'short' | 'balanced' | 'detailed'>('balanced');
  const [preferredWords, setPreferredWords] = useState('');
  const [avoidPhrases, setAvoidPhrases] = useState('');

  // Step 5: Goals
  const [seoGoals, setSeoGoals] = useState<string[]>(['Improve Google rankings', 'Get discovered by AI search']);
  const [priorityPages, setPriorityPages] = useState('');

  // Step 6: Competitors & Topics
  const [competitorsInput, setCompetitorsInput] = useState('');
  const [targetKeywords, setTargetKeywords] = useState('');

  // Step 7 & 8: Discovery & Readiness
  const [discoveryStage, setDiscoveryStage] = useState(0);
  const [discoveryRunning, setDiscoveryRunning] = useState(false);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);
  const [discoveryStats, setDiscoveryStats] = useState<{
    pagesDiscovered: number;
    pagesAnalyzed: number;
    sectionsIdentified: number;
    topicsFound: number;
    topics: string[];
  } | null>(null);
  const [serverAssessment, setServerAssessment] = useState<ReadinessAssessment | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'saving' | 'saved' | 'local'>('idle');
  const [loadingResume, setLoadingResume] = useState(true);

  // Hydrate from localStorage + Supabase
  useEffect(() => {
    try {
      const saved = localStorage.getItem('overlayseo-onboarding-v2');
      if (saved) {
        const d = JSON.parse(saved);
        if (typeof d.step === 'number') setStep(d.step);
        if (d.fullName) setFullName(d.fullName);
        if (d.workspaceName) setWorkspaceName(d.workspaceName);
        if (d.company) setCompany(d.company);
        if (d.jobTitle) setJobTitle(d.jobTitle);
        if (d.basicSaved) setBasicSaved(Boolean(d.basicSaved));
        if (d.verificationToken) setVerificationToken(d.verificationToken);
        if (d.domainVerified) setDomainVerified(Boolean(d.domainVerified));
        if (d.websiteUrl) setWebsiteUrl(d.websiteUrl);
        if (d.websiteName) setWebsiteName(d.websiteName);
        if (d.primaryCountry) setPrimaryCountry(d.primaryCountry);
        if (d.primaryLanguage) setPrimaryLanguage(d.primaryLanguage);
        if (d.siteValidated) setSiteValidated(Boolean(d.siteValidated));
        if (d.sitePreview) setSitePreview(d.sitePreview);
        if (d.businessDescription) setBusinessDescription(d.businessDescription);
        if (d.niche) setNiche(d.niche);
        if (d.offerings) setOfferings(d.offerings);
        if (d.differentiators) setDifferentiators(d.differentiators);
        if (d.primaryAudience) setPrimaryAudience(d.primaryAudience);
        if (d.targetLocations) setTargetLocations(d.targetLocations);
        if (d.customerProblem) setCustomerProblem(d.customerProblem);
        if (d.customerType) setCustomerType(d.customerType);
        if (Array.isArray(d.toneStyles) && d.toneStyles.length) setToneStyles(d.toneStyles);
        if (d.contentLength) setContentLength(d.contentLength);
        if (d.preferredWords) setPreferredWords(d.preferredWords);
        if (d.avoidPhrases) setAvoidPhrases(d.avoidPhrases);
        if (Array.isArray(d.seoGoals) && d.seoGoals.length) setSeoGoals(d.seoGoals);
        if (d.priorityPages) setPriorityPages(d.priorityPages);
        if (d.competitorsInput) setCompetitorsInput(d.competitorsInput);
        if (d.targetKeywords) setTargetKeywords(d.targetKeywords);
        if (d.discoveryStats) setDiscoveryStats(d.discoveryStats);
      }
    } catch {}

    fetch('/api/onboarding')
      .then((r) => r.json())
      .then((data) => {
        if (data.userFirstName) setUserFirstName(data.userFirstName);
        if (data.profile) {
          if (data.profile.full_name) setFullName(data.profile.full_name);
          if (data.profile.company) setCompany(data.profile.company);
          if (data.profile.job_title) setJobTitle(data.profile.job_title);
        }
        if (data.workspace) {
          if (data.workspace.name) setWorkspaceName(data.workspace.name);
          if (data.workspace.basic_onboarding_completed) setBasicSaved(true);
        }
        if (!data.authenticated) {
          setSyncStatus('local');
          return;
        }
        setSyncStatus('saved');
        if (data.website) {
          setWebsiteUrl(data.website.root_url || '');
          setWebsiteName(data.website.name || '');
          setPrimaryCountry(data.website.primary_country || 'US');
          setPrimaryLanguage(data.website.primary_language || 'en');
          setSiteValidated(true);
          setDomainVerified(Boolean(data.website.verified));
          if (data.website.verification_token) setVerificationToken(data.website.verification_token);
          setSitePreview({
            domain: data.website.domain,
            siteTitle: data.website.site_title || data.website.name || data.website.domain,
            faviconUrl: data.website.favicon_url || '',
            detectedPlatform: data.website.detected_platform || '',
          });
          if (Array.isArray(data.website.priority_pages)) {
            setPriorityPages(data.website.priority_pages.join(', '));
          }
          if (typeof data.website.onboarding_step === 'number' && data.website.onboarding_step > 0) {
            setStep(data.website.onboarding_step);
          }
        }
        if (data.brand) {
          setBusinessDescription(data.brand.business_description || '');
          setNiche(data.brand.niche || '');
          setOfferings(data.brand.products_services || '');
          setDifferentiators(data.brand.value_proposition || '');
          if (Array.isArray(data.brand.tone_styles) && data.brand.tone_styles.length) {
            setToneStyles(data.brand.tone_styles);
          } else if (data.brand.tone_style) {
            setToneStyles([data.brand.tone_style]);
          }
          if (data.brand.content_length_preference) setContentLength(data.brand.content_length_preference);
          if (Array.isArray(data.brand.preferred_vocabulary)) setPreferredWords(data.brand.preferred_vocabulary.join(', '));
          if (Array.isArray(data.brand.avoid_phrases)) setAvoidPhrases(data.brand.avoid_phrases.join(', '));
          if (Array.isArray(data.brand.seo_goals) && data.brand.seo_goals.length) setSeoGoals(data.brand.seo_goals);
          if (Array.isArray(data.brand.target_keywords)) setTargetKeywords(data.brand.target_keywords.join(', '));
          if (Array.isArray(data.brand.competitors)) setCompetitorsInput(data.brand.competitors.join(', '));
        }
        if (data.audience) {
          setPrimaryAudience(data.audience.primary_audience || '');
          if (Array.isArray(data.audience.target_locations) && data.audience.target_locations.length) {
            setTargetLocations(data.audience.target_locations.join(', '));
          }
          if (Array.isArray(data.audience.customer_problems) && data.audience.customer_problems.length) {
            setCustomerProblem(data.audience.customer_problems[0] || '');
          }
          if (data.audience.customer_type) setCustomerType(data.audience.customer_type);
        }
        if (data.readiness) {
          setServerAssessment({
            overallScore: data.readiness.overall_score,
            state: data.readiness.state,
            optimizationUnlocked: data.readiness.overall_score >= 90,
            dimensions: data.readiness.dimensions || [],
            missingItems: data.readiness.missing_items || [],
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoadingResume(false));
  }, []);

  // Auto-persist local draft (skip until initial hydration completes so reload never clobbers saved state)
  useEffect(() => {
    if (loadingResume) return;
    try {
      localStorage.setItem(
        'overlayseo-onboarding-v2',
        JSON.stringify({
          step,
          fullName,
          workspaceName,
          company,
          jobTitle,
          basicSaved,
          verificationToken,
          domainVerified,
          websiteUrl,
          websiteName,
          primaryCountry,
          primaryLanguage,
          siteValidated,
          sitePreview,
          businessDescription,
          niche,
          offerings,
          differentiators,
          primaryAudience,
          targetLocations,
          customerProblem,
          customerType,
          toneStyles,
          contentLength,
          preferredWords,
          avoidPhrases,
          seoGoals,
          priorityPages,
          competitorsInput,
          targetKeywords,
          discoveryStats,
        })
      );
    } catch {}
  }, [
    loadingResume, step, fullName, workspaceName, company, jobTitle, basicSaved, verificationToken, domainVerified,
    websiteUrl, websiteName, primaryCountry, primaryLanguage, siteValidated, sitePreview,
    businessDescription, niche, offerings, differentiators, primaryAudience, targetLocations,
    customerProblem, customerType, toneStyles, contentLength, preferredWords, avoidPhrases,
    seoGoals, priorityPages, competitorsInput, targetKeywords, discoveryStats,
  ]);

  const liveReadiness = useMemo(() => {
    if (serverAssessment && step === 8) return serverAssessment;
    const kws = targetKeywords.split(',').map((s) => s.trim()).filter(Boolean);
    return calculateAIReadiness({
      websiteConnected: siteValidated && Boolean(websiteUrl.trim()),
      businessDescription,
      niche,
      businessConfirmed: Boolean(businessDescription.trim() && niche.trim()),
      primaryAudience,
      customerProblemsCount: customerProblem.trim() ? 1 : 0,
      audienceConfirmed: Boolean(primaryAudience.trim()),
      toneStyle: toneStyles[0] || 'professional',
      voiceConfirmed: toneStyles.length > 0,
      pagesCrawledCount: discoveryStats?.pagesDiscovered || 0,
      sectionsAnalyzedCount: discoveryStats?.sectionsIdentified || 0,
      targetKeywordsCount: Math.max(kws.length, discoveryStats?.topicsFound || 0),
      seoGoalsCount: seoGoals.length,
      conversionGoal: seoGoals[0] || '',
      userFeedbackCount: step >= 7 ? 1 : 0,
    });
  }, [
    serverAssessment, step, siteValidated, websiteUrl, businessDescription, niche,
    primaryAudience, customerProblem, toneStyles, targetKeywords, seoGoals, discoveryStats,
  ]);

  const persistToSupabase = useCallback(
    async (
      nextStep: number,
      completed = false,
      action: 'save_basic' | 'save_step' | 'skip_remaining' = 'save_step'
    ): Promise<boolean> => {
      if (!websiteUrl.trim() || !siteValidated || syncStatus === 'local') return false;
      setSyncStatus('saving');
      try {
        const res = await fetch('/api/onboarding', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action,
            fullName,
            workspaceName,
            company,
            jobTitle,
            websiteUrl,
            websiteName: websiteName || sitePreview?.domain || '',
            siteTitle: sitePreview?.siteTitle || '',
            faviconUrl: sitePreview?.faviconUrl || '',
            detectedPlatform: sitePreview?.detectedPlatform || '',
            primaryCountry,
            primaryLanguage,
            onboardingStep: nextStep,
            onboardingCompleted: completed,
            businessDescription,
            niche,
            offerings,
            differentiators,
            primaryAudience,
            targetLocations: targetLocations.split(',').map((s) => s.trim()).filter(Boolean),
            customerProblem,
            customerType,
            toneStyles,
            toneStyle: toneStyles[0] || 'professional',
            contentLengthPreference: contentLength,
            preferredVocabulary: preferredWords.split(',').map((s) => s.trim()).filter(Boolean),
            avoidPhrases: avoidPhrases.split(',').map((s) => s.trim()).filter(Boolean),
            seoGoals,
            priorityPages,
            competitors: competitorsInput.split(',').map((s) => s.trim()).filter(Boolean),
            targetKeywords,
            pagesCrawled: discoveryStats?.pagesDiscovered || 0,
            confirmed: nextStep >= 6,
          }),
        });
        if (res.status === 401) {
          setSyncStatus('local');
          return false;
        } else if (res.ok) {
          const data = await res.json();
          setSyncStatus('saved');
          if (action === 'save_basic' || data.gate?.basicOnboardingCompleted) {
            setBasicSaved(true);
          }
          if (data.verificationToken) setVerificationToken(data.verificationToken);
          if (data.assessment) setServerAssessment(data.assessment);
          return true;
        } else {
          const errData = await res.json().catch(() => null);
          if (errData?.error) setSiteError(errData.error);
          setSyncStatus('idle');
          return false;
        }
      } catch {
        setSyncStatus('local');
        return false;
      }
      return false;
    },
    [
      fullName, workspaceName, company, jobTitle,
      websiteUrl, siteValidated, syncStatus, websiteName, sitePreview, primaryCountry, primaryLanguage,
      businessDescription, niche, offerings, differentiators, primaryAudience, targetLocations,
      customerProblem, customerType, toneStyles, contentLength, preferredWords, avoidPhrases,
      seoGoals, priorityPages, competitorsInput, targetKeywords, discoveryStats,
    ]
  );

  const handleSkipRemaining = async () => {
    if (!basicSaved && (fullName.trim().length < 2 || workspaceName.trim().length < 2 || !siteValidated)) {
      setSiteError('Complete your full name, workspace name, and primary root domain before skipping optional steps.');
      setStep(1);
      return;
    }
    setSkipping(true);
    try {
      await persistToSupabase(step, false, 'skip_remaining');
      window.location.assign('/dashboard');
    } finally {
      setSkipping(false);
    }
  };

  const handleValidateWebsite = async () => {
    if (!websiteUrl.trim()) {
      setSiteError('Enter your website address first.');
      return;
    }
    setValidatingSite(true);
    setVerifyProgress('Starting website check…');
    setSiteError(null);
    setSiteWarning(null);
    setPlatformSupported(true);
    setPlatformRequested(false);
    try {
      const res = await fetch('/api/onboarding/validate-website?stream=1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
        body: JSON.stringify({ url: websiteUrl }),
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = await readNdjsonStream<any>(res, (msg) => setVerifyProgress(msg));
      if (!data.ok) {
        setSiteValidated(false);
        setSitePreview(null);
        throw new Error(data.error || 'Could not validate website.');
      }

      if (data.warning) setSiteWarning(data.warning);
      if (typeof data.platformSupported === 'boolean') setPlatformSupported(data.platformSupported);
      setWebsiteUrl(data.website.normalizedUrl);
      if (!websiteName.trim()) setWebsiteName(data.website.brandName);
      setSitePreview({
        domain: data.website.domain,
        siteTitle: data.website.siteTitle,
        faviconUrl: data.website.faviconUrl,
        detectedPlatform: data.website.detectedPlatform,
      });
      setSiteValidated(true);

      // Populate inferred suggestions only where user hasn't already typed
      if (!niche && data.inferred?.industry) {
        setNiche(data.inferred.industry);
        setInferredBusiness(true);
      }
      if (!businessDescription && data.inferred?.businessDescription) {
        setBusinessDescription(data.inferred.businessDescription);
        setInferredBusiness(true);
      }
      if (!primaryAudience && data.inferred?.primaryAudience) {
        setPrimaryAudience(data.inferred.primaryAudience);
        setInferredAudienceFlag(true);
      }
      if (!customerProblem && data.inferred?.customerProblems) {
        setCustomerProblem(data.inferred.customerProblems);
        setInferredAudienceFlag(true);
      }
      if (!targetKeywords && Array.isArray(data.inferred?.topics) && data.inferred.topics.length) {
        setTargetKeywords(data.inferred.topics.join(', '));
      }
    } catch (err) {
      setSiteError(err instanceof Error ? err.message : 'Validation failed.');
    } finally {
      setValidatingSite(false);
      setVerifyProgress('');
    }
  };

  const handleRunDiscovery = async () => {
    setStep(7);
    setDiscoveryRunning(true);
    setDiscoveryError(null);
    setDiscoveryStage(0);
    setDiscoveryProgress('Starting website discovery…');
    await persistToSupabase(7, false);

    try {
      const res = await fetch('/api/onboarding/discover?stream=1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
        body: JSON.stringify({
          websiteUrl,
          websiteName,
          businessDescription,
          niche,
          primaryAudience,
          customerProblem,
          toneStyle: toneStyles[0] || 'professional',
          seoGoals,
          targetKeywords,
        }),
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = await readNdjsonStream<any>(res, (msg) => {
        setDiscoveryProgress(msg);
        const lower = msg.toLowerCase();
        if (lower.includes('connecting')) setDiscoveryStage(0);
        else if (lower.includes('sitemap')) setDiscoveryStage(1);
        else if (lower.includes('mapping')) setDiscoveryStage(2);
        else if (lower.includes('analyzing page')) setDiscoveryStage(3);
        else if (lower.includes('calculating')) setDiscoveryStage(6);
      });

      if (!data.ok) {
        throw new Error(data.error || 'Website discovery failed.');
      }

      setDiscoveryStage(7);
      setDiscoveryProgress('');
      setDiscoveryStats({
        pagesDiscovered: data.discovery.pagesDiscovered,
        pagesAnalyzed: data.discovery.pagesAnalyzed,
        sectionsIdentified: data.discovery.sectionsIdentified,
        topicsFound: data.discovery.topicsFound,
        topics: data.discovery.topics || [],
      });
      if (data.assessment) setServerAssessment(data.assessment);
      await persistToSupabase(8, true);

      setTimeout(() => {
        setDiscoveryRunning(false);
        setStep(8);
      }, 650);
    } catch (err) {
      setDiscoveryRunning(false);
      setDiscoveryProgress('');
      setDiscoveryError(err instanceof Error ? err.message : 'Discovery encountered an issue.');
    }
  };

  const goToStep = (next: number) => {
    setStep(next);
    if (next >= 1 && next <= 6) {
      persistToSupabase(next, false);
    }
  };

  const toggleTone = (id: string) => {
    setToneStyles((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      return [...prev, id].slice(0, 3);
    });
  };

  const toggleGoal = (goal: string) => {
    setSeoGoals((prev) => (prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]));
  };

  const guidedProgressPct = step >= 1 && step <= 6 ? Math.round((step / 6) * 100) : step >= 7 ? 100 : 0;

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] font-sans antialiased flex flex-col">
      {/* Top Header */}
      <header className="border-b border-[var(--border-hairline)] px-4 sm:px-6 h-14 flex items-center justify-between sticky top-0 z-30 bg-[var(--bg-page)]/90 backdrop-blur-md">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <AffynkLogo size={20} />
          <span className="font-semibold text-sm tracking-tight">OverlaySEO</span>
          <span className="text-[11px] text-[var(--text-muted)] hidden sm:inline">by affynk</span>
        </Link>

        <div className="flex items-center gap-3">
          {syncStatus === 'saving' && (
            <span className="text-[11px] text-[var(--text-muted)] inline-flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin" /> Saving…
            </span>
          )}
          {syncStatus === 'saved' && (
            <span className="text-[11px] font-medium inline-flex items-center gap-1" style={{ color: 'var(--status-success)' }}>
              <CheckCircle2 className="w-3 h-3" /> Saved to workspace
            </span>
          )}
          {syncStatus === 'local' && (
            <Link href="/login" className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap">
              <span className="hidden sm:inline">Local draft · </span>Sign in to sync
            </Link>
          )}
          <ThemeToggle compact />
          <Link href="/dashboard" className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
            Dashboard
          </Link>
        </div>
      </header>

      {/* Progress Bar for Guided Steps 1-6 */}
      {step >= 1 && step <= 6 && (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]/60">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3">
            <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] mb-2">
              <span className="font-medium">
                Step {step} of 6 · {STEP_LABELS[step - 1]}
              </span>
              <span className="font-mono tabular-nums">
                {6 - step} remaining · {guidedProgressPct}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--btn-primary-bg)] transition-all duration-300 ease-out motion-reduce:transition-none"
                style={{ width: `${guidedProgressPct}%` }}
              />
            </div>
            <div className="hidden sm:flex items-center justify-between mt-2.5 gap-2">
              {STEP_LABELS.map((label, idx) => {
                const sNum = idx + 1;
                const done = step > sNum;
                const active = step === sNum;
                return (
                  <button
                    key={label}
                    type="button"
                    disabled={sNum > step && !siteValidated}
                    onClick={() => {
                      if (sNum <= step || siteValidated) goToStep(sNum);
                    }}
                    className={`flex items-center gap-1.5 text-[11px] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      active
                        ? 'font-semibold text-[var(--text-primary)]'
                        : done
                        ? 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] border ${
                        done
                          ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)]'
                          : active
                          ? 'border-[var(--text-primary)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                          : 'border-[var(--border-hairline)]'
                      }`}
                      style={done ? { color: 'var(--status-success)' } : undefined}
                    >
                      {done ? <Check className="w-2.5 h-2.5" /> : sNum}
                    </span>
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          {step >= 2 && step <= 6 && basicSaved && (
            <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
              <span>
                Fewer details reduce AI readiness and keep Visual Studio locked until you reach 90%.
              </span>
              <button
                type="button"
                onClick={handleSkipRemaining}
                disabled={skipping}
                className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-2 self-start sm:self-auto shrink-0 cursor-pointer disabled:opacity-50"
              >
                {skipping ? 'Saving & continuing…' : 'Skip for now → Go to Dashboard'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 sm:py-14">
        {loadingResume ? (
          <div className="w-full max-w-xl space-y-4 animate-pulse motion-reduce:animate-none">
            <div className="h-8 w-2/3 rounded-lg bg-[var(--bg-subtle)]" />
            <div className="h-4 w-full rounded-lg bg-[var(--bg-subtle)]" />
            <div className="h-44 w-full rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]" />
          </div>
        ) : (
          <div className="w-full max-w-2xl transition-all duration-300 motion-reduce:transition-none">
            {/* STEP 0: WELCOME */}
            {step === 0 && (
              <section className="space-y-8">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[11px] font-medium text-[var(--text-secondary)]">
                    <Sparkles className="w-3.5 h-3.5" /> Personalized Website Intelligence
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
                    {userFirstName ? `Welcome, ${userFirstName}. ` : ''}Let&apos;s get to know your website.
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
                    Before we start improving your search visibility, let&apos;s understand your business, your audience and what makes your website yours.
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
                  <div className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">What we&apos;ll set up together</div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      { icon: Globe, text: 'Understand your business' },
                      { icon: Users, text: 'Learn your audience' },
                      { icon: Compass, text: 'Explore your website' },
                      { icon: Layers, text: 'Build your website intelligence' },
                      { icon: Target, text: 'Unlock personalized recommendations' },
                    ].map((item, i) => (
                      <div key={item.text} className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]">
                        <div className="w-7 h-7 rounded-lg bg-[var(--bg-subtle)] flex items-center justify-center shrink-0 text-xs font-mono text-[var(--text-secondary)]">
                          {i + 1}
                        </div>
                        <span className="text-xs font-medium">{item.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Let&apos;s get started <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHowItWorks((v) => !v)}
                    className="px-4 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" /> Explore how it works
                  </button>
                </div>

                {showHowItWorks && (
                  <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 text-xs text-[var(--text-secondary)] space-y-2 leading-relaxed">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--text-primary)]">How OverlaySEO learns your site</span>
                      <button type="button" onClick={() => setShowHowItWorks(false)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p>
                      Instead of giving generic SEO checklists, OverlaySEO combines your business context with live page crawling. Once your AI Readiness reaches 90%, every title, content, and AI-search suggestion stays aligned with your voice and goals.
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* STEP 1: MANDATORY BASIC DETAILS & WEBSITE */}
            {step === 1 && (
              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--bg-page)] border border-[var(--border-hairline)] text-[11px] font-medium text-[var(--text-secondary)]">
                    Required · Step 1
                  </div>
                  <h1 className="text-2xl font-semibold tracking-tight">Set up your workspace &amp; primary domain</h1>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    Each workspace represents one primary root domain and its subdomains. Complete these mandatory details to continue.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                      Full name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={INPUT_LIMITS.name}
                      value={fullName}
                      onChange={(e) => setFullName(cleanText(e.target.value, INPUT_LIMITS.name))}
                      placeholder="Alex Rivera"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                      Workspace name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={INPUT_LIMITS.name}
                      value={workspaceName}
                      onChange={(e) => setWorkspaceName(cleanText(e.target.value, INPUT_LIMITS.name))}
                      placeholder="Acme Cloud SEO"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                      Company name <span className="text-[var(--text-muted)]">(optional)</span>
                    </label>
                    <input
                      type="text"
                      maxLength={INPUT_LIMITS.name}
                      value={company}
                      onChange={(e) => setCompany(cleanText(e.target.value, INPUT_LIMITS.name))}
                      placeholder="Acme Inc."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                      Job title <span className="text-[var(--text-muted)]">(optional)</span>
                    </label>
                    <input
                      type="text"
                      maxLength={INPUT_LIMITS.name}
                      value={jobTitle}
                      onChange={(e) => setJobTitle(cleanText(e.target.value, INPUT_LIMITS.name))}
                      placeholder="Head of Growth"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Website URL</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        maxLength={INPUT_LIMITS.url}
                        value={websiteUrl}
                        onChange={(e) => {
                          setWebsiteUrl(cleanUrlInput(e.target.value, INPUT_LIMITS.url));
                          setSiteValidated(false);
                          setSiteError(null);
                        }}
                        placeholder="yourwebsite.com"
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                      />
                      <button
                        type="button"
                        onClick={handleValidateWebsite}
                        disabled={validatingSite || !websiteUrl.trim()}
                        className="px-4 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shrink-0"
                      >
                        {validatingSite ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
                        {validatingSite ? 'Checking…' : siteValidated ? 'Re-verify' : 'Verify Website'}
                      </button>
                    </div>
                  </div>

                  {validatingSite && verifyProgress && (
                    <div className="pt-1">
                      <LiveStatusPill message={verifyProgress} />
                    </div>
                  )}

                  {siteError && (
                    <div className="p-3 rounded-xl border border-[var(--status-error-border)] bg-[var(--status-error-bg)] text-xs flex items-start gap-2" style={{ color: 'var(--status-error)' }}>
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{siteError}</span>
                    </div>
                  )}

                  {siteWarning && (
                    <div className="p-3.5 rounded-xl border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-xs space-y-2" style={{ color: 'var(--status-warning)' }}>
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{siteWarning}</span>
                      </div>
                      {!platformSupported && sitePreview?.detectedPlatform && (
                        <div className="pl-6">
                          {platformRequested ? (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Support request submitted for {sitePreview.detectedPlatform}.
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={requestingPlatform}
                              onClick={async () => {
                                if (requestingPlatform) return;
                                setRequestingPlatform(true);
                                try {
                                  await fetch('/api/platform-requests', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                      platform: sitePreview.detectedPlatform,
                                      domain: sitePreview.domain,
                                    }),
                                  });
                                  setPlatformRequested(true);
                                } finally {
                                  setRequestingPlatform(false);
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              {requestingPlatform && <Loader2 className="w-3 h-3 animate-spin" />}
                              {requestingPlatform ? 'Submitting…' : `Request ${sitePreview.detectedPlatform} Support`}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {siteValidated && sitePreview && (
                    <div className="p-4 rounded-xl border border-[var(--status-success-border)] bg-[var(--bg-page)] flex items-center gap-3.5">
                      {sitePreview.faviconUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={sitePreview.faviconUrl}
                          alt={sitePreview.domain}
                          className="w-9 h-9 rounded-lg border border-[var(--border-hairline)] object-contain bg-white p-1 shrink-0"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-[var(--bg-subtle)] flex items-center justify-center shrink-0">
                          <Globe className="w-4 h-4 text-[var(--text-muted)]" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold truncate">{sitePreview.siteTitle}</span>
                          {sitePreview.detectedPlatform && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                              {sitePreview.detectedPlatform}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] font-mono truncate">{sitePreview.domain}</div>
                      </div>
                      <StatusBadge severity="pass" label="Connected" />
                    </div>
                  )}

                  <div className="grid sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-[var(--text-secondary)]">Brand / Website Name</label>
                        <CharCount current={websiteName.length} max={INPUT_LIMITS.name} />
                      </div>
                      <input
                        type="text"
                        maxLength={INPUT_LIMITS.name}
                        value={websiteName}
                        onChange={(e) => setWebsiteName(cleanText(e.target.value, INPUT_LIMITS.name))}
                        placeholder="Acme Cloud"
                        className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Primary Market</label>
                      <CustomSelect
                        value={primaryCountry}
                        onChange={setPrimaryCountry}
                        searchable
                        searchPlaceholder="Search market…"
                        options={MARKET_OPTIONS}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Primary Language</label>
                      <CustomSelect
                        value={primaryLanguage}
                        onChange={setPrimaryLanguage}
                        searchable
                        searchPlaceholder="Search language…"
                        options={LANGUAGE_OPTIONS}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[var(--border-hairline)]">
                  <button type="button" onClick={() => setStep(0)} className="px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-medium cursor-pointer inline-flex items-center gap-1.5">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={savingStep || !siteValidated || fullName.trim().length < 2 || workspaceName.trim().length < 2}
                    onClick={async () => {
                      if (savingStep) return;
                      setSavingStep(true);
                      try {
                        const saved = await persistToSupabase(2, false, 'save_basic');
                        if (saved || syncStatus === 'local') setStep(2);
                      } finally {
                        setSavingStep(false);
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer active:scale-[0.98] transition-all"
                  >
                    {savingStep ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…
                      </>
                    ) : (
                      <>
                        Save &amp; Continue <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </section>
            )}

            {/* STEP 2: YOUR BUSINESS */}
            {step === 2 && (
              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <h1 className="text-2xl font-semibold tracking-tight">Tell us a little about your business.</h1>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                      This helps OverlaySEO avoid generic SEO advice and focus on what you actually sell.
                    </p>
                  </div>
                  {inferredBusiness && (
                    <span className="text-[10px] font-medium px-2.5 py-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)] shrink-0">
                      Prefilled from site · Review
                    </span>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">What does your business do?</label>
                    <textarea
                      rows={3}
                      value={businessDescription}
                      onChange={(e) => { setBusinessDescription(e.target.value); setInferredBusiness(false); }}
                      placeholder="e.g., We help engineering teams automate cloud deployments with zero-downtime rollouts."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">Which industry best describes it?</label>
                    <div className="flex flex-wrap gap-2 mb-2.5">
                      {INDUSTRY_SUGGESTIONS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => { setNiche(item); setInferredBusiness(false); }}
                          className={`px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                            niche === item
                              ? 'border-[var(--text-primary)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-medium'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={niche}
                      onChange={(e) => setNiche(e.target.value)}
                      placeholder="Or type your specific industry or niche"
                      className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Products or services offered</label>
                      <input
                        type="text"
                        value={offerings}
                        onChange={(e) => setOfferings(e.target.value)}
                        placeholder="e.g., Cloud CLI, Team Plans, Managed Hosting"
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">What makes your business different?</label>
                      <input
                        type="text"
                        value={differentiators}
                        onChange={(e) => setDifferentiators(e.target.value)}
                        placeholder="e.g., 10x faster setup, transparent pricing"
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[var(--border-hairline)]">
                  <button type="button" onClick={() => goToStep(1)} className="px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-medium cursor-pointer inline-flex items-center gap-1.5">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={!businessDescription.trim() || !niche.trim()}
                    onClick={() => goToStep(3)}
                    className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    Continue <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            )}

            {/* STEP 3: YOUR AUDIENCE */}
            {step === 3 && (
              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <h1 className="text-2xl font-semibold tracking-tight">Who are you trying to reach?</h1>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                      Knowing your audience helps us match search intent and clarity to the right readers.
                    </p>
                  </div>
                  <span className="text-[10px] font-medium px-2.5 py-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)] shrink-0">
                    {inferredAudienceFlag ? 'Inferred · Edit to confirm' : 'User confirmed'}
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">Are your customers individuals, businesses, or both?</label>
                    <div className="grid grid-cols-3 gap-2.5">
                      {([
                        { id: 'individuals', label: 'Individuals' },
                        { id: 'businesses', label: 'Businesses' },
                        { id: 'both', label: 'Both' },
                      ] as const).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => { setCustomerType(opt.id); setInferredAudienceFlag(false); }}
                          className={`py-2.5 px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                            customerType === opt.id
                              ? 'border-[var(--text-primary)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Who is your ideal customer?</label>
                    <input
                      type="text"
                      value={primaryAudience}
                      onChange={(e) => { setPrimaryAudience(e.target.value); setInferredAudienceFlag(false); }}
                      placeholder="e.g., Founders, marketing leads, and growth engineers at SaaS startups"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">What problems are they trying to solve?</label>
                    <textarea
                      rows={2}
                      value={customerProblem}
                      onChange={(e) => { setCustomerProblem(e.target.value); setInferredAudienceFlag(false); }}
                      placeholder="e.g., Low organic visibility and unclear product messaging"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Which countries or locations do you target?</label>
                    <input
                      type="text"
                      value={targetLocations}
                      onChange={(e) => setTargetLocations(e.target.value)}
                      placeholder="e.g., United States, United Kingdom, Canada"
                      className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[var(--border-hairline)]">
                  <button type="button" onClick={() => goToStep(2)} className="px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-medium cursor-pointer inline-flex items-center gap-1.5">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={!primaryAudience.trim()}
                    onClick={() => goToStep(4)}
                    className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    Continue <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            )}

            {/* STEP 4: YOUR BRAND VOICE */}
            {step === 4 && (
              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
                <div className="space-y-1.5">
                  <h1 className="text-2xl font-semibold tracking-tight">How should your brand sound?</h1>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    Select up to 3 tones and see how your copy adapts in real time.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {TONE_OPTIONS.map((t) => {
                    const active = toneStyles.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTone(t.id)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[var(--text-primary)] bg-[var(--bg-page)] shadow-xs'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-page)]/60 hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold">{t.label}</span>
                          {active && <Check className="w-3.5 h-3.5" style={{ color: 'var(--status-success)' }} />}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] leading-snug">{t.desc}</div>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">How do you prefer your content?</label>
                  <div className="grid sm:grid-cols-3 gap-2.5">
                    {([
                      { id: 'short', label: 'Short and direct' },
                      { id: 'balanced', label: 'Balanced and informative' },
                      { id: 'detailed', label: 'Detailed and educational' },
                    ] as const).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setContentLength(opt.id)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                          contentLength === opt.id
                            ? 'border-[var(--text-primary)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Writing Preview */}
                <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="font-medium uppercase tracking-wider">Live Writing Preview</span>
                    <span className="font-mono capitalize">{toneStyles[toneStyles.length - 1] || 'professional'} · {contentLength}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                    {getVoicePreview(toneStyles[toneStyles.length - 1] || 'professional', contentLength, websiteName || sitePreview?.domain || 'Your brand')}
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Preferred words (optional)</label>
                    <input
                      type="text"
                      value={preferredWords}
                      onChange={(e) => setPreferredWords(e.target.value)}
                      placeholder="e.g., reliable, measurable, workspace"
                      className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Phrases to avoid (optional)</label>
                    <input
                      type="text"
                      value={avoidPhrases}
                      onChange={(e) => setAvoidPhrases(e.target.value)}
                      placeholder="e.g., revolutionary, world-class, synergy"
                      className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[var(--border-hairline)]">
                  <button type="button" onClick={() => goToStep(3)} className="px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-medium cursor-pointer inline-flex items-center gap-1.5">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(5)}
                    className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    Continue <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            )}

            {/* STEP 5: YOUR GOALS */}
            {step === 5 && (
              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
                <div className="space-y-1.5">
                  <h1 className="text-2xl font-semibold tracking-tight">What would you like to achieve?</h1>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    Select everything that matters right now. We&apos;ll prioritize recommendations around these goals.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {GOAL_OPTIONS.map((goal) => {
                    const active = seoGoals.includes(goal);
                    return (
                      <button
                        key={goal}
                        type="button"
                        onClick={() => toggleGoal(goal)}
                        className={`p-3.5 rounded-xl border text-left flex items-center justify-between text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--text-primary)] bg-[var(--bg-page)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-page)]/60 hover:border-[var(--border-strong)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <span>{goal}</span>
                        {active && <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--status-success)' }} />}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Which pages, products, or services matter most? (optional)</label>
                  <input
                    type="text"
                    value={priorityPages}
                    onChange={(e) => setPriorityPages(e.target.value)}
                    placeholder="e.g., /pricing, /features, Enterprise Cloud"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                  />
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[var(--border-hairline)]">
                  <button type="button" onClick={() => goToStep(4)} className="px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-medium cursor-pointer inline-flex items-center gap-1.5">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    disabled={seoGoals.length === 0}
                    onClick={() => goToStep(6)}
                    className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    Continue <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            )}

            {/* STEP 6: COMPETITORS & TOPICS */}
            {step === 6 && (
              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
                <div className="space-y-1.5">
                  <h1 className="text-2xl font-semibold tracking-tight">Who else is competing for your audience?</h1>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    Optional: add competitors or target topics to sharpen your initial knowledge base.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Competitor URLs (comma-separated, optional)</label>
                    <input
                      type="text"
                      value={competitorsInput}
                      onChange={(e) => setCompetitorsInput(e.target.value)}
                      placeholder="e.g., competitor1.com, competitor2.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Target keywords or topics</label>
                    <input
                      type="text"
                      value={targetKeywords}
                      onChange={(e) => setTargetKeywords(e.target.value)}
                      placeholder="e.g., ai seo, answer engine optimization, visual seo"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-hairline)]">
                  <button type="button" onClick={() => goToStep(5)} className="px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-medium cursor-pointer inline-flex items-center gap-1.5">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleRunDiscovery}
                      className="px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Skip &amp; Analyze
                    </button>
                    <button
                      type="button"
                      onClick={handleRunDiscovery}
                      className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      Start Website Discovery <Sparkles className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* STEP 7: REAL-TIME DISCOVERY */}
            {step === 7 && (
              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
                <div className="space-y-1.5">
                  <h1 className="text-2xl font-semibold tracking-tight">We&apos;re getting to know your website.</h1>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    OverlaySEO is exploring your pages, understanding your content and building a knowledge base around your business.
                  </p>
                  {discoveryRunning && discoveryProgress && (
                    <div className="pt-2">
                      <LiveStatusPill message={discoveryProgress} />
                    </div>
                  )}
                </div>

                {discoveryStats && (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]">
                      <div className="text-lg font-bold tabular-nums">{discoveryStats.pagesDiscovered}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">pages discovered</div>
                    </div>
                    <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]">
                      <div className="text-lg font-bold tabular-nums">{discoveryStats.sectionsIdentified}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">sections identified</div>
                    </div>
                    <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]">
                      <div className="text-lg font-bold tabular-nums">{discoveryStats.topicsFound}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">topic groups found</div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {DISCOVERY_STAGES.map((st, idx) => {
                    const done = !discoveryRunning && !discoveryError ? true : idx < discoveryStage;
                    const active = discoveryRunning && idx === discoveryStage;
                    return (
                      <div
                        key={st.title}
                        className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                          active
                            ? 'border-[var(--border-strong)] bg-[var(--bg-page)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-page)]/50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium">{st.title}</div>
                          <div className="text-[11px] text-[var(--text-muted)]">{st.detail}</div>
                        </div>
                        <div className="shrink-0">
                          {done ? (
                            <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--status-success)' }} />
                          ) : active ? (
                            <Loader2 className="w-4 h-4 animate-spin text-[var(--text-primary)]" />
                          ) : (
                            <div className="w-2 h-2 rounded-full bg-[var(--border-strong)]" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {!discoveryRunning && !discoveryStats && !discoveryError && (
                  <div className="flex items-center justify-between pt-3 border-t border-[var(--border-hairline)]">
                    <button
                      type="button"
                      onClick={() => goToStep(6)}
                      className="px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-medium cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleRunDiscovery}
                      className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Start Website Discovery
                    </button>
                  </div>
                )}

                {discoveryError && (
                  <div className="p-4 rounded-xl border border-[var(--status-error-border)] bg-[var(--status-error-bg)] space-y-3">
                    <div className="text-xs flex items-center gap-2" style={{ color: 'var(--status-error)' }}>
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{discoveryError}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleRunDiscovery}
                        className="px-3.5 py-2 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Retry Discovery
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(8)}
                        className="px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs font-medium cursor-pointer"
                      >
                        Continue to Readiness &amp; Verification
                      </button>
                      <Link
                        href="/dashboard"
                        className="px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] text-xs font-medium inline-flex items-center gap-1"
                      >
                        Go to Dashboard <ArrowRight className="w-3 h-3" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => goToStep(6)}
                        className="px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] text-xs font-medium cursor-pointer"
                      >
                        Back to Settings
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* STEP 8: AI READINESS REVEAL & 90% MILESTONE */}
            {step === 8 && (
              <section className="space-y-6">
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="space-y-2">
                      <StatusBadge
                        severity={liveReadiness.optimizationUnlocked ? 'pass' : 'warn'}
                        label={liveReadiness.state}
                      />
                      <h1 className="text-2xl font-semibold tracking-tight">Your website intelligence is taking shape.</h1>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md">
                        This score shows how well OverlaySEO understands your business, brand, audience and website.
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <ScoreRing score={liveReadiness.overallScore} size={84} stroke={7} />
                    </div>
                  </div>

                  {/* 90% Milestone Banner */}
                  {liveReadiness.optimizationUnlocked ? (
                    <div className="p-5 rounded-xl border border-[var(--status-success-border)] bg-[var(--status-success-bg)] space-y-3">
                      <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--status-success)' }}>
                        <ShieldCheck className="w-4 h-4" /> Your website is ready for intelligent optimization.
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        OverlaySEO now has enough verified context to create recommendations that understand your business, audience and brand.
                      </p>
                      <div className="grid sm:grid-cols-2 gap-1.5 pt-1 text-xs text-[var(--text-primary)]">
                        {[
                          'Personalized SEO recommendations',
                          'Context-aware content improvements',
                          'Brand-consistent rewriting',
                          'AEO opportunities',
                          'GEO and AI discovery recommendations',
                          'Keyword and topic opportunities',
                          'Page-level optimization plans',
                        ].map((cap) => (
                          <div key={cap} className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--status-success)' }} />
                            <span>{cap}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] space-y-2">
                      <div className="text-xs font-semibold" style={{ color: 'var(--status-warning)' }}>
                        Almost there: reach 90% to unlock deep optimization ({liveReadiness.overallScore}% / 90%)
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {liveReadiness.missingItems[0] || 'Complete remaining business, audience, or topic details below.'}
                      </p>
                    </div>
                  )}

                  {/* 8 Readiness Dimensions */}
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {liveReadiness.dimensions.map((d) => (
                      <div key={d.key} className="p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-medium truncate">{d.label}</div>
                          <div className="text-[11px] text-[var(--text-muted)] truncate">{d.detail}</div>
                        </div>
                        <span className="font-mono text-xs font-semibold tabular-nums shrink-0">
                          {d.earned}/{d.weight}%
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-hairline)]">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="px-4 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-medium cursor-pointer"
                    >
                      Refine Profile Answers
                    </button>
                    <div className="flex items-center gap-2.5">
                      <Link
                        href={`/dashboard/tool${websiteUrl ? `?url=${encodeURIComponent(websiteUrl)}` : ''}`}
                        className="px-4 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs font-medium hover:border-[var(--border-strong)]"
                      >
                        Open Visual Studio
                      </Link>
                      <Link
                        href="/dashboard"
                        className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        Enter Dashboard <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>

                {sitePreview?.domain && verificationToken && (
                  <DomainVerificationCard
                    rootDomain={sitePreview.domain.replace(/^www\./, '')}
                    verificationToken={verificationToken}
                    verified={domainVerified}
                    onVerified={() => setDomainVerified(true)}
                  />
                )}
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
