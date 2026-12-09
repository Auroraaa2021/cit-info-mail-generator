import { loadNewsletter } from "@/lib/newsletter"
import { IMAP_HOST, saveDraft } from "@/lib/imap"
import { getSmtpCredentials } from "@/lib/smtp-session"

export async function POST(request: Request) {
  try {
    const credentials = await getSmtpCredentials()
    if (!credentials) {
      return Response.json({ error: "Please log in with your SMTP account first." }, { status: 401 })
    }

    const { sheetUrl, cutoffDate } = await request.json()

    if (!sheetUrl) {
      return Response.json({ error: "Google Sheet URL is required." }, { status: 400 })
    }

    const newsletter = await loadNewsletter(sheetUrl, { cutoffDate })

    try {
      const { mailbox } = await saveDraft({
        credentials,
        imapAuth: { user: credentials.user, pass: credentials.pass },
        subject: newsletter.emailTitle,
        html: newsletter.html,
      })
      return Response.json({ success: true, mailbox })
    } catch (error) {
      console.error(error)
      return Response.json(
        { error: `Could not save the draft via IMAP (${credentials.imapHost || IMAP_HOST}:${credentials.imapPort || 993}). Check that your login username and password are valid for this mailbox.` },
        { status: 502 },
      )
    }
  } catch (error) {
    console.error(error)
    return Response.json({ error: (error as Error).message }, { status: 500 })
  }
}
