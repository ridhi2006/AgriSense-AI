import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = path.resolve(process.cwd(), 'src');
const OUTPUT_FILE = path.resolve(process.cwd(), 'src/i18n/generatedResources.ts');

const SUPPORTED_LANGUAGES = [
  'en','es','fr','de','it','pt','ru','ja','zh','ko','hi','bn','ar','tr','nl','pl','sv','vi','th','id','fil','uk','he','el','hu','cs','ro','da','fi','no','sq','bg','hr','sr','sk','sl','et','lv','lt','fa','ur','ta','te','ml','kn','mr','gu','pa',
];

const TRANSLATE = process.argv.includes('--translate');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const readAllFiles = (dir, files = []) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      readAllFiles(fullPath, files);
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      files.push(fullPath);
    }
  }
  return files;
};

const extractStrings = (content) => {
  const results = new Set();

  const useTranslateRegex = /useTranslate\(\s*(['"`])([\s\S]*?)\1\s*\)/g;
  let match;
  while ((match = useTranslateRegex.exec(content)) !== null) {
    results.add(match[2]);
  }

  const useTranslateArrayRegex = /useTranslateArray\(\s*\[([\s\S]*?)\]\s*\)/g;
  while ((match = useTranslateArrayRegex.exec(content)) !== null) {
    const arrayContent = match[1];
    const stringRegex = /(['"`])([\s\S]*?)\1/g;
    let strMatch;
    while ((strMatch = stringRegex.exec(arrayContent)) !== null) {
      results.add(strMatch[2]);
    }
  }

  return results;
};

const collectAllStrings = () => {
  const files = readAllFiles(ROOT_DIR);
  const allStrings = new Set();
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    const extracted = extractStrings(content);
    extracted.forEach((s) => allStrings.add(s));
  }
  return Array.from(allStrings).filter(Boolean).sort();
};

const translateViaMyMemory = async (text, target) => {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${target}`;
  const response = await fetch(url);
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  const data = await response.json();
  return data?.responseData?.translatedText || text;
};

const translateWithBackoff = async (text, target, attempt = 0) => {
  try {
    return await translateViaMyMemory(text, target);
  } catch (error) {
    if (error?.status === 429 && attempt < 5) {
      const backoff = Math.min(1000 * Math.pow(2, attempt + 1), 8000);
      await sleep(backoff);
      return translateWithBackoff(text, target, attempt + 1);
    }
    return text;
  }
};

const generateResources = async () => {
  const phrases = collectAllStrings();
  const resources = {};

  for (const lang of SUPPORTED_LANGUAGES) {
    resources[lang] = { translation: {} };
  }

  for (const phrase of phrases) {
    resources.en.translation[phrase] = phrase;
  }

  if (TRANSLATE) {
    for (const lang of SUPPORTED_LANGUAGES) {
      if (lang === 'en') continue;
      for (const phrase of phrases) {
        const translated = await translateWithBackoff(phrase, lang);
        resources[lang].translation[phrase] = translated;
        await sleep(400);
      }
    }
  }

  const output = `export const generatedResources = ${JSON.stringify(resources, null, 2)} as const;\n`;
  fs.writeFileSync(OUTPUT_FILE, output, 'utf-8');
  console.log(`✅ Generated resources at ${OUTPUT_FILE}`);
};

generateResources();
