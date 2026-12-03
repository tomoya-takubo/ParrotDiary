import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  throw new Error('Missing env.NEXT_PUBLIC_SUPABASE_URL');
}
if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  throw new Error('Missing env.NEXT_PUBLIC_SUPABASE_ANON_KEY');
}

/**
 * ブラウザ用のSupabaseクライアントを取得
 * ログイン画面・middlewareと同じく、ログイン情報をCookieに保存する（ブラウザではシングルトン）
 * @returns Supabaseクライアント
 */
export const getSupabase = () => createClientComponentClient();

// 互換性のために直接インスタンスをエクスポート
export const supabase = getSupabase();
