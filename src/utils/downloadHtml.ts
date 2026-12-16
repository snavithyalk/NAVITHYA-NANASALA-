import JSZip from 'jszip';
import { STANDALONE_HTML } from '../data/standaloneHtml';

const projectFiles = import.meta.glob(
  [
    '/src/**/*.{ts,tsx,css}',
    '/index.html',
    '/README.md',
    '/package.json',
    '/tsconfig.json',
    '/vite.config.ts',
    '/metadata.json',
    '/.env.example',
    '/firebase-hosting/firebase.json',
    '/firebase-hosting/firestore.rules',
  ],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;

const FIREBASERC_FALLBACK = JSON.stringify({ projects: { default: 'adds-8e932' } }, null, 2) + '\n';

const ROOT_FIREBASE_JSON =
  JSON.stringify(
    {
      hosting: {
        public: '.',
        ignore: ['firebase.json', 'firestore.rules', 'react-app/**', 'firebase-hosting/**', '**/.*'],
        rewrites: [{ source: '**', destination: '/index.html' }],
      },
      firestore: {
        rules: 'firestore.rules',
      },
    },
    null,
    2
  ) + '\n';

const README_FALLBACK = `# NAVITHYA NANASALA | නවිත්‍යා නැනසල

Smart MCQ Learning Portal, EduPub Sri Lanka Syllabus (Grades 1-11), School Exam Papers, Student Ranks & Sri Lankan Teachers Directory in Galle.

## Publish to GitHub Pages

1. Create a GitHub repository and upload \`index.html\`, \`style.css\`, \`app.js\`, \`firebase-sync.js\`, \`README.md\`, and \`.nojekyll\` from the root folder.
2. Open **Settings -> Pages**, choose **Deploy from a branch**, select **main** and **/ (root)**, and click **Save**.
`;

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function dedentBlock(code: string): string {
  const lines = code.replace(/^\r?\n/, '').replace(/\r?\n\s*$/, '').split('\n');
  return lines.map((line) => (line.startsWith('  ') ? line.slice(2) : line)).join('\n') + '\n';
}

export function buildGitHubPublishBundle(rawHtml: string): {
  indexHtml: string;
  styleCss: string;
  appJs: string;
  firebaseSyncJs: string;
} {
  let html = rawHtml;
  let styleCss = '';
  let firebaseSyncJs = '';
  let appJs = '';

  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
  if (styleMatch) {
    styleCss = dedentBlock(styleMatch[1]);
    html = html.replace(/<style>[\s\S]*?<\/style>/, () => '<link rel="stylesheet" href="style.css" />');
  }

  const moduleMatch = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  if (moduleMatch) {
    firebaseSyncJs = dedentBlock(moduleMatch[1]);
    html = html.replace(
      /<script type="module">[\s\S]*?<\/script>/,
      () => '<script type="module" src="firebase-sync.js"></script>'
    );
  }

  const mainScriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  if (mainScriptMatch) {
    appJs = dedentBlock(mainScriptMatch[1]);
    html = html.replace(/<script>[\s\S]*?<\/script>/, () => '<script src="app.js"></script>');
  }

  return {
    indexHtml: html,
    styleCss,
    appJs,
    firebaseSyncJs,
  };
}

export function downloadStandaloneHtml(): void {
  const blob = new Blob([STANDALONE_HTML], { type: 'text/html;charset=utf-8' });
  triggerBlobDownload(blob, 'index.html');
}

export async function downloadFullProjectZip(): Promise<void> {
  const zip = new JSZip();
  const ghBundle = buildGitHubPublishBundle(STANDALONE_HTML);
  const readmeContent = projectFiles['/README.md'] || README_FALLBACK;
  const firebaseJson = projectFiles['/firebase-hosting/firebase.json'];
  const firestoreRules = projectFiles['/firebase-hosting/firestore.rules'];

  // GitHub Pages ready static files at ZIP root (index.html, style.css, app.js, firebase-sync.js, README.md)
  zip.file('index.html', ghBundle.indexHtml);
  zip.file('style.css', ghBundle.styleCss);
  zip.file('app.js', ghBundle.appJs);
  zip.file('firebase-sync.js', ghBundle.firebaseSyncJs);
  zip.file('README.md', readmeContent);
  zip.file('.nojekyll', '');
  zip.file('.firebaserc', FIREBASERC_FALLBACK);
  zip.file('firebase.json', ROOT_FIREBASE_JSON);
  if (firestoreRules) zip.file('firestore.rules', firestoreRules);

  // Single-file Firebase Hosting package
  zip.file('firebase-hosting/index.html', STANDALONE_HTML);
  zip.file('firebase-hosting/.firebaserc', FIREBASERC_FALLBACK);
  if (firebaseJson) zip.file('firebase-hosting/firebase.json', firebaseJson);
  if (firestoreRules) zip.file('firebase-hosting/firestore.rules', firestoreRules);

  // Full React + Vite + TypeScript source project inside react-app/
  Object.entries(projectFiles).forEach(([filePath, content]) => {
    const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
    if (cleanPath.startsWith('firebase-hosting/') || cleanPath === 'README.md') return;
    zip.file(`react-app/${cleanPath}`, content);
  });
  zip.file('react-app/README.md', readmeContent);

  const blob = await zip.generateAsync({ type: 'blob' });
  triggerBlobDownload(blob, 'navithya-nanasala-github-code.zip');
}
