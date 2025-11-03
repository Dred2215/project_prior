import { buildN8nUrl } from "@/lib/env";
import type { WebhookResponse } from "../types/hasFile";

/**
 * Processa e envia vários arquivos para um webhook em
 * um único POST, retorna apenas o conteúdo concatenado.
 * @param files Uma lista de arquivos para enviar.
 * @returns O texto concatenado retornado pelo webhook.
 */
export const processUploadedFiles = async (
  files: File[]
): Promise<string> => {
  if (!files || files.length === 0) {
    console.warn("Nenhum arquivo selecionado para envio.");
    return "";
  }

  const formData = new FormData();
  files.forEach((file) => {
    formData.append("file", file, file.name);
  });

  try {
    const response = await fetch(buildN8nUrl("test2_ia"), {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(
        `Falha no envio (status ${response.status}): ${response.statusText}`
      );
    }

    const result = (await response.json()) as {
      status: string;
      concatenated_content: string;
    };

    // checa o status retornado pelo webhook
    if (result.status !== "success") {
      throw new Error(`Webhook retornou status inesperado: ${result.status}`);
    }

    // Atualiza a página após processar os arquivos
    window.location.reload();
    return result.concatenated_content;
  } catch (error) {
    console.error("❌ Erro ao enviar arquivos ou processar a resposta:", error);
    throw error; // relança para o caller tratar
  }
};

/**
 * Faz uma requisição GET para o webhook e retorna o objeto tipado,
 * ou `null` se acontecer qualquer erro de rede ou parse.
 */
export const fetchWebhookData = async (): Promise<WebhookResponse | null> => {
  const url = buildN8nUrl("fd8527a7-6f0d-45b0-9d21-11e2e5f8c048");

  try {
    const response = await fetch(url);

    // Lê o body como texto para pegar até mesmo mensagens de erro no 500
    const text = await response.text();

    if (!response.ok) {
      console.error(`🚨 Webhook retornou HTTP ${response.status}:\n${text}`);
      return null;
    }

    // Tenta parsear o JSON. Se falhar, cai no catch abaixo.
    const data: WebhookResponse = JSON.parse(text);

    // Salva no localStorage para poder usar em outro arquivo
    localStorage.setItem("webhookResponse", JSON.stringify(data));

    return data;
  } catch (err) {
    console.error("❌ Erro ao acessar ou parsear o webhook:", err);
    return null;
  }
};

/**
 * Recupera a última resposta do webhook salva no localStorage,
 * ou `null` se não existir nada.
 */
export const getStoredWebhookData = (): WebhookResponse | null => {
  const raw = localStorage.getItem("webhookResponse");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WebhookResponse;
  } catch {
    return null;
  }
};
