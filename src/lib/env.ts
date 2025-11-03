const sanitizeBaseUrl = (value?: string) =>
  value ? value.replace(/\/$/, "") : undefined;

const createUrlBuilder = (rawValue: string | undefined, key: string) => {
  const sanitized = sanitizeBaseUrl(rawValue);

  return (path: string) => {
    if (!sanitized) {
      throw new Error(
        `Missing environment variable ${key}. Please define it in your Vite .env file.`
      );
    }

    const normalizedPath = path.replace(/^\//, "");

    return normalizedPath ? `${sanitized}/${normalizedPath}` : sanitized;
  };
};

export const buildN8nUrl = createUrlBuilder(
  import.meta.env.VITE_N8N_BASE_URL,
  "VITE_N8N_BASE_URL"
);
