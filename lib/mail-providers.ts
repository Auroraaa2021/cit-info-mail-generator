export const MAIL_PROVIDERS = [
  { id: "tum-exchange", label: "TUM Exchange", imapHost: "xmail.tum.mwn.de", imapPort: 993 },
  { id: "cit", label: "CIT Mail", imapHost: "mail.cit.tum.de", imapPort: 993 },
  { id: "math", label: "Mathematics Mail", imapHost: "mail.ma.tum.de", imapPort: 993 },
  { id: "other", label: "Other mail service", imapHost: "", imapPort: 993 },
] as const

export type MailProviderId = (typeof MAIL_PROVIDERS)[number]["id"]

const HOSTNAME_PATTERN = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i

export function resolveImapServer(
  providerId: unknown,
  customHost: unknown,
  customPort: unknown,
): { imapHost: string; imapPort: number } | { error: string } {
  const provider = MAIL_PROVIDERS.find((entry) => entry.id === providerId)
  if (!provider) return { error: "Please choose an email configuration." }
  if (provider.id !== "other") return { imapHost: provider.imapHost, imapPort: provider.imapPort }

  const host = typeof customHost === "string" ? customHost.trim().toLowerCase() : ""
  if (!HOSTNAME_PATTERN.test(host) || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) {
    return { error: "Please enter a valid IMAP server hostname, e.g. imap.example.com." }
  }

  const port = typeof customPort === "number" ? customPort : Number(customPort)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return { error: "Please enter a valid IMAP port (1-65535)." }
  }

  return { imapHost: host, imapPort: port }
}
