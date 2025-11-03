// types.ts
export interface WebhookResponse {
  status: string;      // ex: "not have file" ou "success"
  hasFile: boolean;    // true | false
  concatenated_content?: string; // pode ou não vir, dependendo do endpoint
}
