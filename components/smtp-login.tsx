"use client"

import { useState, type FormEvent } from "react"
import { MAIL_PROVIDERS, detectProviderFromEmail, type MailProviderId } from "@/lib/mail-providers"

export function SmtpLogin({ user, onChange }: { user: string | null; onChange: (user: string | null) => void }) {
  const [provider, setProvider] = useState<MailProviderId>("tum-exchange")
  const [imapHost, setImapHost] = useState("")
  const [imapPort, setImapPort] = useState("993")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [sender, setSender] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!sender.trim() || !password) {
      setError("Bitte E-Mail-Adresse und Passwort eingeben.")
      return
    }
    if (provider === "other" && (!imapHost.trim() || !imapPort)) {
      setError("Please enter an IMAP server and port.")
      return
    }

    setBusy(true)
    setError("")
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: username.trim(),
          pass: password,
          from: sender.trim(),
          provider,
          imapHost: imapHost.trim(),
          imapPort: Number(imapPort),
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setPassword("")
      onChange(data.user)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    setBusy(true)
    try {
      await fetch("/api/login", { method: "DELETE" })
      onChange(null)
    } finally {
      setBusy(false)
    }
  }

  if (user) {
    return (
      <div>
        <p>
          Logged in as <strong>{user}</strong>
        </p>
        <button type="button" onClick={logout} disabled={busy}>
          Log Out
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={login}>
      <label htmlFor="mailProvider">Email Configuration</label>
      <select
        id="mailProvider"
        value={provider}
        onChange={(event) => setProvider(event.target.value as MailProviderId)}
      >
        {MAIL_PROVIDERS.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.id === "other" ? entry.label : `${entry.label} (${entry.imapHost})`}
          </option>
        ))}
      </select>

      {provider === "other" && (
        <div className="imap-custom">
          <div>
            <label htmlFor="imapHost">IMAP Server</label>
            <input
              id="imapHost"
              required
              autoComplete="off"
              placeholder="e.g. imap.example.com"
              value={imapHost}
              onChange={(event) => setImapHost(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="imapPort">IMAP Port</label>
            <input
              id="imapPort"
              type="number"
              required
              min={1}
              max={65535}
              inputMode="numeric"
              value={imapPort}
              onChange={(event) => setImapPort(event.target.value)}
            />
          </div>
        </div>
      )}

      <label htmlFor="smtpSender">Email</label>
      <input
        id="smtpSender"
        type="email"
        autoComplete="email"
        placeholder="Your email address, e.g. max.mustermann@tum.de"
        value={sender}
        onChange={(event) => {
          setSender(event.target.value)
          const detected = detectProviderFromEmail(event.target.value)
          if (detected) setProvider(detected)
        }}
      />

      <label htmlFor="smtpPassword">Password</label>
      <input
        id="smtpPassword"
        type="password"
        autoComplete="current-password"
        placeholder="Your mail password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />

      <label htmlFor="smtpUser">Username (optional)</label>
      <input
        id="smtpUser"
        autoComplete="username"
        placeholder="Only if different from your email, e.g. CIT login musterma"
        aria-describedby="smtpUserHint"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
      />
      <p id="smtpUserHint">
        Leave empty to log in with your email address. For the CIT server, enter your CIT login without @cit.tum.de.
      </p>

      <button type="submit" disabled={busy}>
        {busy ? "Logging in..." : "Log In"}
      </button>

      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
    </form>
  )
}
