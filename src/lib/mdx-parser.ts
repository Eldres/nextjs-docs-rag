import type { Chunk } from './types';

const CHUNK_SIZE = 800;
const CHUNK_OVERLAP = 100;

export function parseMdxIntoChunks(filePath: string, rawMdx: string): Chunk[] {
  const headingMatches = [...rawMdx.matchAll(/^## (.+)$/gm)];
  if (headingMatches.length === 0) return [];

  const chunks: Chunk[] = [];
  for (let i = 0; i < headingMatches.length; i++) {
    const heading = headingMatches[i][1].trim();
    const bodyStart = headingMatches[i].index! + headingMatches[i][0].length;
    const bodyEnd = i + 1 < headingMatches.length ? headingMatches[i + 1].index! : rawMdx.length;
    const body = rawMdx.slice(bodyStart, bodyEnd).trim();
    if (body.length === 0) continue;

    if (body.length <= CHUNK_SIZE) {
      chunks.push({ filePath, heading, content: body });
      continue;
    }

    for (let start = 0; start < body.length; start += CHUNK_SIZE - CHUNK_OVERLAP) {
      const window = body.slice(start, start + CHUNK_SIZE).trim();
      if (window.length > 0) {
        chunks.push({ filePath, heading, content: window });
      }
      if (start + CHUNK_SIZE >= body.length) break;
    }
  }
  return chunks;
}

// Scoped to the "Getting Started" guide rather than the full App Router docs
// tree: the full tree is ~4400 chunks, well over Gemini's free-tier daily
// embedding quota (1000 requests/day). This subset (19 files, ~360 chunks)
// is a complete, coherent guide and leaves headroom under that quota for
// eval runs in the same day.
const NEXTJS_DOCS_PATH = 'docs/01-app/01-getting-started';

export async function fetchDocsAtCommit(
  commitSha: string,
): Promise<{ filePath: string; rawMdx: string }[]> {
  const treeResponse = await fetch(
    `https://api.github.com/repos/vercel/next.js/git/trees/${commitSha}?recursive=1`,
  );
  if (!treeResponse.ok) {
    throw new Error(`Failed to fetch tree at ${commitSha}: ${treeResponse.status}`);
  }
  const tree = (await treeResponse.json()) as { tree: { path: string; type: string }[] };

  const mdxPaths = tree.tree
    .filter((entry) => entry.type === 'blob')
    .filter((entry) => entry.path.startsWith(NEXTJS_DOCS_PATH))
    .filter((entry) => entry.path.endsWith('.mdx'));

  const files = await Promise.all(
    mdxPaths.map(async (entry) => {
      const rawResponse = await fetch(
        `https://raw.githubusercontent.com/vercel/next.js/${commitSha}/${entry.path}`,
      );
      if (!rawResponse.ok) {
        throw new Error(`Failed to fetch ${entry.path}: ${rawResponse.status}`);
      }
      const rawMdx = await rawResponse.text();
      return { filePath: entry.path, rawMdx };
    }),
  );

  return files;
}
