import { serveProposalHtml } from "@/lib/proposalAssets";

export async function GET(_request, { params }) {
  const { file } = await params;
  return serveProposalHtml(file);
}
