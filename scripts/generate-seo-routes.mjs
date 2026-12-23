import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const BASE_URL = 'https://basicenglish.school';
const SITE_NAME = 'Basic English';
const PERSON_ID = 'https://johnbendfeldt.com/#person';

const ROUTES = [
  {
    path: '/alphabet',
    title: 'English Alphabet & Phonics: 26 Letters & Free Audio',
    description:
      'Learn all 26 letters of the English alphabet with phonics sounds, IPA pronunciation guides, example words, and free studio neural audio for ESL beginners.',
    heading: 'English Alphabet & Phonics — All 26 Letters',
    summary:
      'Master all 26 letters of the English alphabet with clear phonics sounds, IPA pronunciation guides, example words, and studio neural audio.',
  },
  {
    path: '/phrases',
    title: 'Basic English Phrases | Basic English',
    description:
      'Learn essential English phrases for beginners with native audio pronunciation. Greetings, introductions, everyday polite expressions, and travel essentials.',
    heading: 'Basic English Phrases for Beginners',
    summary:
      'Practice essential English greetings, introductions, polite expressions, and travel phrases with native studio audio pronunciation.',
  },
  {
    path: '/numbers',
    title: 'Numbers in English (0–1,000) & Time: Free Chart & Audio',
    description:
      'Learn numbers in English from 0 to 1,000 (1–100, tens & thousands) and how to tell time with pronunciation guides and free studio neural audio.',
    heading: 'Numbers in English (0–1,000) & Telling Time',
    summary:
      'Learn to count in English from 0 to 1,000 and tell time accurately with interactive pronunciation cards and studio neural audio.',
  },
  {
    path: '/words',
    title: 'Common English Words | Basic English',
    description:
      'Learn high-frequency English vocabulary with audio pronunciation and contextual definitions. Build your English vocabulary with everyday words.',
    heading: 'Common English Words & Vocabulary',
    summary:
      'Build your core ESL vocabulary with high-frequency everyday English words, clear contextual meanings, and studio neural audio.',
  },
  {
    path: '/quiz',
    title: 'English Quiz | Basic English',
    description:
      'Test your English knowledge with interactive quizzes covering alphabet, phonics, vocabulary, numbers, and everyday phrases. Free English language practice.',
    heading: 'Interactive English Practice Quiz',
    summary:
      'Test your English phonics, vocabulary, numbers, and everyday phrases with adaptive typo-tolerant spaced-repetition quizzes.',
  },
];

const ROUTE_FAQS = {
  '/alphabet': [
    {
      question: 'How many letters are in the English alphabet?',
      answer: 'The English alphabet has 26 letters (5 main vowels A, E, I, O, U and 21 consonants), each presented here with phonics sounds, IPA notation, and studio audio.',
    },
  ],
  '/numbers': [
    {
      question: 'What English numbers are included in this free chart?',
      answer: 'This guide covers counting in English from 0 to 1,000 (including 1–20, tens up to 100, and hundreds up to 1,000) plus telling time with native audio.',
    },
  ],
};

const escapeHtml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export function buildRouteJsonLd(baseJsonLd, route) {
  const canonicalUrl = `${BASE_URL}${route.path}`;
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;
  const graph = Array.isArray(baseJsonLd['@graph']) ? [...baseJsonLd['@graph']] : [];

  graph.push(
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: route.title,
      description: route.description,
      inLanguage: 'en',
      isPartOf: { '@id': `${BASE_URL}/#website` },
      about: { '@id': `${BASE_URL}/#course` },
      author: { '@id': PERSON_ID },
      breadcrumb: { '@id': breadcrumbId },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: SITE_NAME,
          item: `${BASE_URL}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: route.heading,
          item: canonicalUrl,
        },
      ],
    }
  );

  const faqs = ROUTE_FAQS[route.path];
  if (faqs && faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return {
    ...baseJsonLd,
    '@graph': graph,
  };
}

export function generateSeoRoutes() {
  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error(`Missing built index.html at ${indexPath}`);
  }

  const template = fs.readFileSync(indexPath, 'utf-8');
  const ldMatch = template.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  const baseJsonLd = ldMatch ? JSON.parse(ldMatch[1]) : null;

  for (const route of ROUTES) {
    const canonicalUrl = `${BASE_URL}${route.path}`;
    if (!canonicalUrl.startsWith('https://')) {
      throw new Error(`Invalid non-HTTPS canonical URL: ${canonicalUrl}`);
    }
    const escapedCanonical = escapeHtml(canonicalUrl);
    const escapedTitle = escapeHtml(route.title);
    const escapedDesc = escapeHtml(route.description);

    const navHtml = `      <nav aria-label="Lessons and resources">
        <ul>
          <li><a href="/">Basic English Home</a></li>
          <li><a href="/alphabet">English Alphabet &amp; Phonics</a></li>
          <li><a href="/phrases">Basic English Phrases</a></li>
          <li><a href="/numbers">English Numbers &amp; Time</a></li>
          <li><a href="/words">Common English Words</a></li>
          <li><a href="/quiz">English Quiz</a></li>
          <li><a href="/privacy">Privacy Policy</a></li>
          <li><a href="/terms">Terms of Service</a></li>
          <li><a href="https://basiclanguage.school/">Basic Language School – Learn 15 World Languages Free</a></li>
          <li><a href="https://basiclanguage.school/learn/en/grammar">English Grammar &amp; 14 Native Languages on Basic Language School</a></li>
          <li><a href="https://basicfrench.org/">Basic French – Free Online French for Beginners</a></li>
          <li><a href="https://basicrussian.org/">Basic Russian – Free Online Russian for Beginners</a></li>
        </ul>
      </nav>`;

    const staticShellHtml = `<main>
      <h1>${escapeHtml(route.heading)}</h1>
      <p>${escapeHtml(route.summary)}</p>
      <p>Free online ESL course by <a href="https://johnbendfeldt.com/" rel="author">John Bendfeldt</a>.</p>
${navHtml}
    </main>`;

    let html = template
      .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapedTitle}</title>`)
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="description" content="${escapedDesc}" />`
      )
      .replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
        () => `<link rel="canonical" href="${escapedCanonical}" />`
      )
      .replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:url" content="${escapedCanonical}" />`
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:title" content="${escapedTitle}" />`
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta property="og:description" content="${escapedDesc}" />`
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="twitter:title" content="${escapedTitle}" />`
      )
      .replace(
        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
        () => `<meta name="twitter:description" content="${escapedDesc}" />`
      )
      .replace(
        /<noscript>[\s\S]*?<\/noscript>/i,
        () => `<noscript>
      <h1>${escapeHtml(route.heading)}</h1>
      <p>${escapeHtml(route.summary)} Created by <a href="https://johnbendfeldt.com/" rel="author">John Bendfeldt</a>. Please enable JavaScript to use the full interactive app.</p>
${navHtml}
    </noscript>`
      )
      .replace(
        /<div\s+id="root"><\/div>/i,
        () => `<div id="root">${staticShellHtml}</div>`
      );

    if (baseJsonLd) {
      const routeJsonLd = buildRouteJsonLd(baseJsonLd, route);
      const serializedLd = JSON.stringify(routeJsonLd, null, 2)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
      html = html.replace(
        /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
        () => `<script type="application/ld+json">\n${serializedLd}\n    </script>`
      );
    }

    const outFile = path.resolve(DIST_DIR, `${route.path.replace(/^\/+/, '')}.html`);
    if (!outFile.startsWith(DIST_DIR + path.sep)) {
      throw new Error(`Unsafe SEO output path outside dist/: ${route.path}`);
    }
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, html, 'utf-8');
  }

  // Stamp dist/sitemap.xml <lastmod> with the build date so deploys stay fresh
  const distSitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  if (fs.existsSync(distSitemapPath)) {
    const today = new Date().toISOString().slice(0, 10);
    const sitemapXml = fs
      .readFileSync(distSitemapPath, 'utf-8')
      .replace(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g, `<lastmod>${today}</lastmod>`);
    fs.writeFileSync(distSitemapPath, sitemapXml, 'utf-8');
  }

  console.log(`Generated ${ROUTES.length} static SEO route HTML files in dist/`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  generateSeoRoutes();
}

