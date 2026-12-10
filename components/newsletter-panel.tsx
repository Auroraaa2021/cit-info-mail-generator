"use client"

import { useState, type SyntheticEvent } from "react"
import { SmtpLogin } from "@/components/smtp-login"
import { buildDraftEml } from "@/lib/eml"

export type Newsletter = {
  title: string
  html: string
  entryCount: number
  categoryCount: number
}

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })

  return { response, data: await response.json() }
}

function handlePreviewLoad(event: SyntheticEvent<HTMLIFrameElement>) {
  const doc = event.currentTarget.contentDocument
  if (!doc) return

  doc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (clickEvent) => {
      clickEvent.preventDefault()
      const target = doc.getElementById(link.getAttribute("href")!.substring(1))
      target?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  })
}

export function NewsletterPanel({
  newsletter,
  sheetUrl,
  cutoffDate,
  smtpUser,
  onSmtpUserChange,
}: {
  newsletter: Newsletter
  sheetUrl: string
  cutoffDate: string | null
  smtpUser: string | null
  onSmtpUserChange: (user: string | null) => void
}) {
  const loggedIn = Boolean(smtpUser)
  const [testAddress, setTestAddress] = useState("")
  const [finalAddress, setFinalAddress] = useState("")
  const [sending, setSending] = useState(false)

  async function sendTest() {
    const addresses = testAddress
      .split(";")
      .map((address) => address.trim())
      .filter(Boolean)

    if (addresses.length === 0) {
      alert("Enter at least one test Email address.")
      return
    }

    const address = addresses.join("; ")

    if (!confirm("Send Test Email to:\n\n" + addresses.join("\n") + "\n\nContinue?")) return

    setSending(true)
    try {
      const { response, data } = await postJson("/api/send-test", { sheetUrl, cutoffDate, testAddress: address })
      alert(response.ok ? "Test Email sent to " + address + "." : data.error)
    } catch (error) {
      alert((error as Error).message)
    } finally {
      setSending(false)
    }
  }

  async function saveToDrafts() {
    setSending(true)
    try {
      const { response, data } = await postJson("/api/save-draft", { sheetUrl, cutoffDate })
      alert(response.ok ? `Draft saved to your "${data.mailbox}" folder.` : data.error)
    } catch (error) {
      alert((error as Error).message)
    } finally {
      setSending(false)
    }
  }

  // .emltpl is Outlook for Mac's template format; it uses the same MIME content as .eml
  // but opens directly as an editable new message.
  function downloadDraft(extension: "eml" | "emltpl") {
    const eml = buildDraftEml({ subject: newsletter.title, html: newsletter.html })
    const blob = new Blob([eml], { type: extension === "eml" ? "message/rfc822" : "application/octet-stream" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    const safeTitle = newsletter.title.replace(/[/\\:*?"<>|]/g, "-").trim()

    link.href = url
    link.download = (safeTitle || "CIT Info-Mail") + "." + extension
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  async function sendNewsletter() {
    const addresses = finalAddress
      .split(";")
      .map((address) => address.trim())
      .filter(Boolean)

    if (addresses.length === 0) {
      alert("Enter at least one broadcast Email address.")
      return
    }

    const address = addresses.join("; ")

    if (!confirm("This will send the newsletter to:\n\n" + addresses.join("\n") + "\n\nIt will be broadcast to everyone on that list. Continue?")) return
    if (!confirm("Final confirmation:\n\nHave you already sent and checked a test email?")) return

    setSending(true)
    try {
      const { response, data } = await postJson("/api/send", { sheetUrl, cutoffDate, finalAddress: address })
      alert(response.ok ? "Newsletter sent to " + address + "." : data.error)
    } catch (error) {
      alert((error as Error).message)
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="panel" id="newsletterPanel">
      <h2>{newsletter.title}</h2>

      <div className="stats">
        <span>
          Entries: <strong>{newsletter.entryCount}</strong>
        </span>
        <span>
          Categories: <strong>{newsletter.categoryCount}</strong>
        </span>
      </div>

      <h3>Preview</h3>

      <iframe id="preview" title="Newsletter preview" srcDoc={newsletter.html} onLoad={handlePreviewLoad} />

      <hr />

      <h3>Download Draft</h3>

      <p>
        No login needed. Use .eml for all mail apps. In Apple Mail, open it, then choose Message → Send Again to
        edit. Use .emltpl for Outlook on Mac, which opens it directly as an editable new email. Add recipients and
        send from your own account.
      </p>

      <div>
        <button type="button" onClick={() => downloadDraft("eml")}>
          Download Draft (.eml)
        </button>
        <button type="button" onClick={() => downloadDraft("emltpl")}>
          Download for Outlook Mac (.emltpl)
        </button>
      </div>

      <hr />

      <h3>Login</h3>

      <SmtpLogin user={smtpUser} onChange={onSmtpUserChange} />

      {loggedIn && (
        <>
          <hr />

          <h3>Save as Draft</h3>

          <p>
            Save the generated Email to the Drafts folder of your mailbox using your login above.
          </p>

          <button type="button" onClick={saveToDrafts} disabled={sending}>
            Save to Drafts
          </button>

          <hr />

          <h3>Test Email</h3>

          <label htmlFor="testAddress" className="sr-only">
            Test Email addresses, separated by semicolons
          </label>
          <input
            id="testAddress"
            type="text"
            inputMode="email"
            autoComplete="off"
            placeholder="addr1@tum.de; addr2@tum.de"
            value={testAddress}
            onChange={(event) => setTestAddress(event.target.value)}
          />

          <button type="button" onClick={sendTest} disabled={sending}>
            Send Test Email
          </button>

          <hr />

          <h3>Final Send</h3>

          <p>
            Enter the central mailing list address. The newsletter is sent there and broadcast to everyone on it.
            Separate several addresses with semicolons.
          </p>

          <label htmlFor="finalAddress" className="sr-only">
            Broadcast Email addresses, separated by semicolons
          </label>
          <input
            id="finalAddress"
            type="text"
            inputMode="email"
            autoComplete="off"
            placeholder="mailing-list@tum.de; addr1@tum.de; addr2@tum.de"
            value={finalAddress}
            onChange={(event) => setFinalAddress(event.target.value)}
          />

          <button type="button" className="danger" onClick={sendNewsletter} disabled={sending}>
            Send Newsletter
          </button>
        </>
      )}
    </section>
  )
}
