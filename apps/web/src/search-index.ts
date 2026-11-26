import {
  getCalendarDateKey,
  getMomentPagePath,
  getMoments,
  type ResolvedMomentMedia,
} from '@/moments'
import { searchEntries, type SearchEntry, type SearchPhoto } from '@/search'
import { getSortedPosts } from '@/utils'

// What the search overlay (src/components/SearchDialog.astro) searches, as /search.json
// (src/pages/search.json.ts) gives it: every Moment the site shows,
// with its places and its photos' alt text, and every post's title and prose.

/** A photo's smallest size that still fills a thumbnail; a video's poster. */
function getPhoto(media: ResolvedMomentMedia): SearchPhoto | undefined {
  const image = media.type === 'video' ? media.poster : media.src
  if (!media.alt || !image) return undefined
  const source = image.sources.find((candidate) => candidate.width >= 240) ?? image.sources.at(-1)
  return { alt: media.alt, src: source?.src ?? image.src, width: image.width, height: image.height }
}

/** A post's prose without its code, images, link targets, HTML and markup. */
function getProse(markdown: string) {
  return markdown
    .replaceAll(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[^\S\n]*$/gm, '')
    .replaceAll(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replaceAll(/\]\([^)]*\)/g, ']')
    .replaceAll(/<[^>]+>/g, '')
    .replaceAll(/^\s*(?:#+|>|[-*+]|\d+\.)\s+/gm, '')
    .replaceAll(/[*_`~[\]]/g, '')
    .replaceAll(/\s+/g, ' ')
    .trim()
}

let entries: Promise<SearchEntry[]> | undefined

export function getSearchEntries() {
  entries ??= loadSearchEntries()
  return entries
}

async function loadSearchEntries() {
  const moments = (await getMoments()).map((moment): SearchEntry => {
    const photos = moment.media.flatMap((media) => getPhoto(media) ?? [])
    const place = moment.locations.map((location) => location.name).join(' ')
    return {
      kind: 'moment',
      url: getMomentPagePath(moment),
      date: moment.dateKey,
      text: moment.text,
      ...(place ? { place } : {}),
      ...(photos.length > 0 ? { photos } : {}),
    }
  })
  const posts = (await getSortedPosts()).map((post): SearchEntry => ({
    kind: 'post',
    url: `/${post.data.link}/`,
    date: getCalendarDateKey(post.data.pubDate),
    title: post.data.title,
    text: getProse(post.body ?? ''),
  }))
  return [...moments, ...posts]
}

/**
 * The words the empty search overlay offers. A fork starts with no records, and a word
 * that finds nothing used to fail the build, so this is a short list that suits anyone;
 * what the site is actually about comes from its places (getPlaceNames).
 */
const HOT_WORDS = ['生日', '咖啡', '旅行', '照片', '朋友']

let hotWords: Promise<{ word: string; count: number }[]> | undefined

/**
 * The hot words with how many entries each finds; one that finds none fails the build.
 * Counted once a build: every page's search overlay shows them.
 */
export function getHotWords() {
  hotWords ??= getSearchEntries().then((all) => {
    // A word nothing finds is left out rather than failing the build: the list follows the
    // site's own records, which a fresh fork starts without.
    const words = [...new Set([...HOT_WORDS, ...getPlaceNames(all)])]

    return words
      .map((word) => ({ word, count: searchEntries(all, word).length }))
      .filter(({ count }) => count > 0)
      .slice(0, 8)
  })
  return hotWords
}

/** The places the Moments were at, the most used first. */
function getPlaceNames(all: SearchEntry[]): string[] {
  const counts = new Map<string, number>()

  for (const entry of all) {
    if (entry.place) counts.set(entry.place, (counts.get(entry.place) ?? 0) + 1)
  }

  return [...counts.entries()].sort((first, second) => second[1] - first[1]).map(([place]) => place)
}
