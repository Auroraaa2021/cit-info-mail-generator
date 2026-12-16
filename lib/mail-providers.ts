export const IMAP_PROVIDERS = [
  { id: "tum-exchange", label: "TUM Exchange", host: "xmail.mwn.de", port: 993 },
  { id: "cit", label: "CIT Mail", host: "mail.cit.tum.de", port: 993 },
  { id: "math", label: "Mathematics Mail", host: "mail.ma.tum.de", port: 993 },
  { id: "other", label: "Other IMAP server", host: "", port: 993 },
] as const

export const SMTP_PROVIDERS = [
  { id: "lrz", label: "TUM / LRZ", host: "postout.lrz.de", port: 465 },
  { id: "cit", label: "CIT Mail", host: "mail.cit.tum.de", port: 465 },
  { id: "other", label: "Other SMTP server", host: "", port: 587 },
] as const

export type ImapProviderId = (typeof IMAP_PROVIDERS)[number]["id"]
export type SmtpProviderId = (typeof SMTP_PROVIDERS)[number]["id"]

const HOSTNAME_PATTERN = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i

function resolveServer(
  providers: readonly { id: string; host: string; port: number }[],
  kind: "IMAP" | "SMTP",
  providerId: unknown,
  customHost: unknown,
  customPort: unknown,
): { host: string; port: number } | { error: string } {
  const provider = providers.find((entry) => entry.id === providerId)
  if (!provider) return { error: `Please choose an ${kind} configuration.` }
  if (provider.id !== "other") return { host: provider.host, port: provider.port }

  const host = typeof customHost === "string" ? customHost.trim().toLowerCase() : ""
  if (!HOSTNAME_PATTERN.test(host) || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) {
    return { error: `Please enter a valid ${kind} server hostname, e.g. ${kind.toLowerCase()}.example.com.` }
  }

  const port = typeof customPort === "number" ? customPort : Number(customPort)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return { error: `Please enter a valid ${kind} port (1-65535).` }
  }

  return { host, port }
}

export function resolveImapServer(providerId: unknown, customHost: unknown, customPort: unknown) {
  const result = resolveServer(IMAP_PROVIDERS, "IMAP", providerId, customHost, customPort)
  return "error" in result ? result : { imapHost: result.host, imapPort: result.port }
}

export function resolveSmtpServer(providerId: unknown, customHost: unknown, customPort: unknown) {
  const result = resolveServer(SMTP_PROVIDERS, "SMTP", providerId, customHost, customPort)
  return "error" in result ? result : { smtpHost: result.host, smtpPort: result.port }
}
