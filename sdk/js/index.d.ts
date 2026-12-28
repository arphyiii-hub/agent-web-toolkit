export interface ClientOptions {
  rapidApiKey?: string;
  apifyToken?: string;
}

export class AgentWebClient {
  constructor(options?: ClientOptions);
  runApifyActor(actorKey: "cleanweb" | "sec" | "siteintel" | "depguard" | "domaintrust" | string, input: Record<string, unknown>): Promise<unknown[]>;
  cleanWeb(params: { url: string; include_links?: boolean; include_images?: boolean; include_frontmatter?: boolean; max_tokens?: number; chunk_tokens?: number }): Promise<Record<string, unknown>>;
  tableSnap(params: { url: string; table_index?: number; auto_type?: boolean; include_csv?: boolean; include_markdown?: boolean; max_rows?: number }): Promise<Record<string, unknown>>;
  secFinancials(params: { ticker: string; forms?: string; limit?: number }): Promise<Record<string, unknown>>;
  secFilings(params: { ticker: string; form_types?: string; limit?: number }): Promise<Record<string, unknown>>;
  siteIntel(params: { url: string; check_ai_files?: boolean }): Promise<Record<string, unknown>>;
  depGuard(params: { package_name: string; ecosystem?: string; version?: string }): Promise<Record<string, unknown>>;
  domainTrust(params: { domain: string; include_rdap?: boolean }): Promise<Record<string, unknown>>;
}
