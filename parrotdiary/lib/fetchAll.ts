/**
 * Supabase（PostgREST）で大量の行を取りこぼしなく取得するためのヘルパー
 *
 * - Supabaseは1回の問い合わせで最大1000行までしか返さず、超えた分は黙って切り捨てる
 * - .in() に渡すIDが多すぎるとURLが長くなりすぎて失敗する
 */

// 型なしのSupabaseクライアントは列の型をunknownで返すため、受け取り側で型を指定する
type PageResult = { data: unknown[] | null; error: unknown };

/** 1回の問い合わせで取得する行数（Supabaseの既定の上限に合わせる） */
const PAGE_SIZE = 1000;

/** .in() 1回あたりに渡すIDの数 */
const ID_CHUNK_SIZE = 100;

/**
 * range() でページングしながら全件を取得する
 * ページ間で行が重複・欠落しないよう、fetchPage には一意な列を含む order() を必ず指定すること
 * @param fetchPage from〜to 行目を取得する問い合わせ
 */
export async function fetchAllRows<T>(
  fetchPage: (from: number, to: number) => PromiseLike<PageResult>
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    const page = (data ?? []) as T[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

/**
 * IDの一覧を分割して .in() で問い合わせ、結果を結合して返す
 * 各分割の中でもページングするので、1回の結果が1000行を超えても取りこぼさない
 * @param ids 問い合わせるIDの配列
 * @param fetchChunk 分割したIDで from〜to 行目を取得する問い合わせ（一意な列を含む order() を指定すること）
 */
export async function fetchRowsByIds<T>(
  ids: string[],
  fetchChunk: (chunk: string[], from: number, to: number) => PromiseLike<PageResult>
): Promise<T[]> {
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += ID_CHUNK_SIZE) {
    chunks.push(ids.slice(i, i + ID_CHUNK_SIZE));
  }
  const results = await Promise.all(
    chunks.map(chunk => fetchAllRows<T>((from, to) => fetchChunk(chunk, from, to)))
  );
  return results.flat();
}
