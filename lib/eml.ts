function utf8ToBase64(value: string) {
  const bytes = new TextEncoder().encode(value)
  let binary = ""
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binary)
}

function wrapLines(value: string, width = 76) {
  return value.match(new RegExp(`.{1,${width}}`, "g"))?.join("\r\n") ?? ""
}

function encodeHeader(value: string) {
  return /^[\x20-\x7e]*$/.test(value) ? value : `=?UTF-8?B?${utf8ToBase64(value)}?=`
}

export function buildDraftEml({ subject, html }: { subject: string; html: string }) {
  const boundary = `----=_Part_${crypto.randomUUID()}`
  const plain = "Please view this email in an HTML-compatible email client."

  return [
    `Subject: ${encodeHeader(subject)}`,
    // Tells Outlook and Apple Mail to open the file as an editable, unsent draft.
    "X-Unsent: 1",
    "X-Uniform-Type-Identifier: com.apple.mail-draft",
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrapLines(utf8ToBase64(plain)),
    `--${boundary}`,
    "Content-Type: text/html; charset=utf-8",
    "Content-Location: newsletter.html",
    "Content-Transfer-Encoding: base64",
    "",
    wrapLines(utf8ToBase64(html)),
    `--${boundary}--`,
    "",
  ].join("\r\n")
}
