import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

// 처음 쓸 때 한 번만 연결한다. 값은 .env.local에 있고, 여기에는 이름만 적는다.
export function getSupabase(): SupabaseClient {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) {
      throw new Error(".env.local에 Supabase 주소와 키를 넣어 주세요.");
    }
    client = createClient(url, key);
  }
  return client;
}
