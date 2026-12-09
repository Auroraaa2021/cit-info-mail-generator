import { loadNewsletter } from "@/lib/newsletter"
import { IMAP_HOST, saveDraft } from "@/lib/imap"
import { getSmtpCredentials } from "@/lib/smtp-session"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  try {
    const credentials = await getSmtpCredentials()
    if (!credentials) {
      return Response.json({ error: "Please log in with your SMTP account first." }, { status: 401 })
    }

    const { sheetUrl, recipients: rawRecipients, cutoffDate, imapUser, imapPassword } = await request.json()

    if (!sheetUrl) {
      return Response.json({ error: "Google Sheet URL is required." }, { status: 400 })
    }

    const lrzUser = typeof imapUser === "string" ? imapUser.trim() : ""
    const lrzPassword = typeof imapPassword === "string" ? imapPassword : ""
    if (!lrzUser || !lrzPassword || lrzUser.length > 100 || lrzPassword.length > 500) {
      return Response.json({ error: "Enter your TUM-LRZ-Kennung and password." }, { status: 400 })
    }

    const recipients = String(rawRecipients ?? "")
      .split(";")
      .map((address) => address.trim())
      .filter(Boolean)

    const invalid = recipients.filter((address) => !EMAIL_PATTERN.test(address))
    if (invalid.length > 0) {
      return Response.json({ error: "Invalid Email address: " + invalid.join("; ") }, { status: 400 })
    }

    if (recipients.length > 20) {
      return Response.json({ error: "A maximum of 20 Email addresses is allowed." }, { status: 400 })
    }

    const newsletter = await loadNewsletter(sheetUrl, { cutoffDate })

    try {
      const { mailbox } = await saveDraft({
        credentials,
        imapAuth: { user: lrzUser, pass: lrzPassword },
        subject: newsletter.emailTitle,
        html: newsletter.html,
        recipients,
      })
      return Response.json({ success: true, mailbox })
    } catch (error) {
      console.error(error)
      return Response.json(
        { error: `Could not save the draft via IMAP (${IMAP_HOST}:993). Check your TUM-LRZ-Kennung and password.` },
        { status: 502 },
      )
    }
  } catch (error) {
    console.error(error)
    return Response.json({ error: (error as Error).message }, { status: 500 })
  }
}
