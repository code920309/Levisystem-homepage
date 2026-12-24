import { serveProposalHtml } from "@/lib/proposalAssets";

export async function GET() {
  return serveProposalHtml("index.html", { injectBase: true });
}
