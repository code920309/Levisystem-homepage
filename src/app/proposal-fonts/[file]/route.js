import { serveFontAsset } from "@/lib/proposalAssets";

export async function GET(_request, { params }) {
  const { file } = await params;
  return serveFontAsset(file);
}
