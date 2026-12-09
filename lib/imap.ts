import "server-only"
import { ImapFlow } from "imapflow"
import nodemailer from "nodemailer"
import type { SmtpCredentials } from "@/lib/smtp-session"

export const IMAP_HOST = process.env.IMAP_HOST || "xmail.mwn.de"
const IMAP_PORT = Number(process.env.IMAP_PORT || 993)

async function buildMimeMessage({
  from,
  to,
  subject,
  html,
}: {
  from: string
  to: string[]
  subject: string
  html: string
}) {
  // Stream transport only composes the RFC 822 message; nothing is sent.
  const composer = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: "windows" })
  const info = await composer.sendMail({
    from,
    to: to.length > 0 ? to : undefined,
    subject,
    html,
    text: "Please view this email in an HTML-compatible email client.",
  })
  return info.message as Buffer
}

async function findDraftsMailbox(client: ImapFlow) {
  const mailboxes = await client.list()
  const special = mailboxes.find((mailbox) => mailbox.specialUse === "\\Drafts")
  if (special) return special.path
  const byName = mailboxes.find((mailbox) => /^(inbox[./])?(drafts|entw(ü|ue)rfe)$/i.test(mailbox.path))
  return byName?.path ?? "Drafts"
}

export async function saveDraft({
  credentials,
  imapAuth,
  subject,
  html,
  recipients = [],
}: {
  credentials: SmtpCredentials
  imapAuth: { user: string; pass: string }
  subject: string
  html: string
  recipients?: string[]
}) {
  const client = new ImapFlow({
    host: credentials.imapHost || IMAP_HOST,
    port: credentials.imapPort || IMAP_PORT,
    secure: true,
    auth: { user: imapAuth.user, pass: imapAuth.pass },
    logger: false,
  })

  await client.connect()
  try {
    const mailbox = await findDraftsMailbox(client)
    const message = await buildMimeMessage({ from: credentials.from, to: recipients, subject, html })
    await client.append(mailbox, message, ["\\Draft", "\\Seen"])
    return { mailbox }
  } finally {
    await client.logout().catch(() => client.close())
  }
}
