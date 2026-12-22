/* 관리자가 올린 이미지를 API 서버에서 가져와 사이트 주소(/uploads/…)로 보여 줍니다. */
import { fetchUpload } from "@/lib/api";

export async function GET(request, { params }) {
  const { name } = await params;
  if (!/^[0-9a-f-]+\.[a-z]+$/.test(name)) return new Response(null, { status: 404 });
  const res = await fetchUpload(name);
  if (!res.ok) return new Response(null, { status: res.status === 404 ? 404 : 502 });
  const headers = new Headers({ "X-Content-Type-Options": "nosniff" });
  for (const key of ["Content-Type", "Content-Length", "Cache-Control"]) {
    if (res.headers.has(key)) headers.set(key, res.headers.get(key));
  }
  return new Response(res.body, { headers });
}
