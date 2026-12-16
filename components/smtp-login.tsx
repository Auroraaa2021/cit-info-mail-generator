"use client"

import { useState, type FormEvent } from "react"
import {
  IMAP_PROVIDERS,
  SMTP_PROVIDERS,
  type ImapProviderId,
  type SmtpProviderId,
} from "@/lib/mail-providers"

function CustomServerFields({
  kind,
  host,
  port,
  onHostChange,
  onPortChange,
}: {
  kind: "IMAP" | "SMTP"
  host: string
  port: string
  onHostChange: (value: string) => void
  onPortChange: (value: string) => void
}) {
  const id = kind.toLowerCase()
  return (
    <div className="imap-custom">
      <div>
        <label htmlFor={`${id}Host`}>{kind} Server</label>
        <input
          id={`${id}Host`}
          required
          autoComplete="off"
          placeholder={`e.g. ${id}.example.com`}
          value={host}
          onChange={(event) => onHostChange(event.target.value)}
        />
      </div>
      <div>
        <label htmlFor={`${id}Port`}>{kind} Port</label>
        <input
          id={`${id}Port`}
          type="number"
          required
          min={1}
          max={65535}
          inputMode="numeric"
          value={port}
          onChange={(event) => onPortChange(event.target.value)}
        />
      </div>
    </div>
  )
}

export function SmtpLogin({ user, onChange }: { user: string | null; onChange: (user: string | null) => void }) {
  const [smtpProvider, setSmtpProvider] = useState<SmtpProviderId>("lrz")
  const [smtpHost, setSmtpHost] = useState("")
  const [smtpPort, setSmtpPort] = useState("587")
  const [imapProvider, setImapProvider] = useState<ImapProviderId>("tum-exchange")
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
    if (smtpProvider === "other" && (!smtpHost.trim() || !smtpPort)) {
      setError("Please enter an SMTP server and port.")
      return
    }
    if (imapProvider === "other" && (!imapHost.trim() || !imapPort)) {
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
          smtpProvider,
          smtpHost: smtpHost.trim(),
          smtpPort: Number(smtpPort),
          imapProvider,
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
      <label htmlFor="smtpSender">Email</label>
      <input
        id="smtpSender"
        type="email"
        autoComplete="email"
        placeholder="Your email address, e.g. max.mustermann@tum.de"
        value={sender}
        onChange={(event) => setSender(event.target.value)}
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
        placeholder="Only if different from your mail, e.g. musterma without @cit.tum.de"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
      />

      <label htmlFor="smtpProvider">SMTP Configuration (sending)</label>
      <select
        id="smtpProvider"
        value={smtpProvider}
        onChange={(event) => setSmtpProvider(event.target.value as SmtpProviderId)}
      >
        {SMTP_PROVIDERS.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.id === "other" ? entry.label : `${entry.label} (${entry.host}:${entry.port})`}
          </option>
        ))}
      </select>

      {smtpProvider === "other" && (
        <CustomServerFields
          kind="SMTP"
          host={smtpHost}
          port={smtpPort}
          onHostChange={setSmtpHost}
          onPortChange={setSmtpPort}
        />
      )}

      <label htmlFor="imapProvider">IMAP Configuration (saving drafts)</label>
      <select
        id="imapProvider"
        value={imapProvider}
        onChange={(event) => setImapProvider(event.target.value as ImapProviderId)}
      >
        {IMAP_PROVIDERS.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.id === "other" ? entry.label : `${entry.label} (${entry.host})`}
          </option>
        ))}
      </select>

      {imapProvider === "other" && (
        <CustomServerFields
          kind="IMAP"
          host={imapHost}
          port={imapPort}
          onHostChange={setImapHost}
          onPortChange={setImapPort}
        />
      )}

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
