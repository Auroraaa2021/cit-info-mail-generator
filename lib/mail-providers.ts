type SmtpServer = { smtpHost: string; smtpPort: number; smtpSecure: boolean }

type MailProvider = {
  id: string
  label: string
  imapHost: string
  imapPort: number
  // Providers without their own SMTP server send through the default SMTP_HOST (LRZ postout).
  smtp?: SmtpServer
  emailDomains: readonly string[]
}

export const MAIL_PROVIDERS = [
  { id: "tum-exchange", label: "TUM Exchange", imapHost: "xmail.mwn.de", imapPort: 993, emailDomains: ["tum.de", "mytum.de"] },
  { id: "cit", label: "CIT Mail", imapHost: "mail.cit.tum.de", imapPort: 993, emailDomains: ["cit.tum.de", "in.tum.de"] },
  {
    id: "math",
    label: "Mathematics Mail",
    imapHost: "mail.ma.tum.de",
    imapPort: 993,
    smtp: { smtpHost: "mail.ma.tum.de", smtpPort: 465, smtpSecure: true },
    emailDomains: ["ma.tum.de"],
  },
  { id: "other", label: "Other mail service", imapHost: "", imapPort: 993, emailDomains: [] },
] as const satisfies readonly MailProvider[]

export type MailProviderId = (typeof MAIL_PROVIDERS)[number]["id"]

export function detectProviderFromEmail(email: string): MailProviderId | null {
  const domain = email.trim().toLowerCase().split("@")[1]
  if (!domain) return null
  const match = MAIL_PROVIDERS.find((provider) =>
    (provider.emailDomains as readonly string[]).some((entry) => domain === entry),
  )
  return match?.id ?? null
}

const HOSTNAME_PATTERN = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i

export function resolveMailServers(
  providerId: unknown,
  customHost: unknown,
  customPort: unknown,
): ({ imapHost: string; imapPort: number } & Partial<SmtpServer>) | { error: string } {
  const provider: MailProvider | undefined = MAIL_PROVIDERS.find((entry) => entry.id === providerId)
  if (!provider) return { error: "Please choose an email configuration." }
  if (provider.id !== "other") {
    return { imapHost: provider.imapHost, imapPort: provider.imapPort, ...provider.smtp }
  }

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
