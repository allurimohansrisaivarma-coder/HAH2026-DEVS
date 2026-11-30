"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { submitFromDrive } from "@/app/actions";

/* Google Identity Services + Google Picker, loaded on demand.
   Uses the narrow `drive.file` scope: the app can only read files the student picks. */

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
const APP_ID = process.env.NEXT_PUBLIC_GOOGLE_APP_ID;

// Minimal typings for the Google globals we use
type TokenResponse = { access_token?: string; error?: string };
type PickerDoc = { id: string; name: string; mimeType: string };
type PickerData = { action: string; docs?: PickerDoc[] };
declare global {
  interface Window {
    gapi?: { load: (lib: string, cb: () => void) => void };
    google?: {
      accounts: { oauth2: { initTokenClient: (cfg: { client_id: string; scope: string; callback: (r: TokenResponse) => void }) => { requestAccessToken: () => void } } };
      picker: {
        PickerBuilder: new () => PickerBuilder;
        DocsView: new () => { setIncludeFolders: (b: boolean) => unknown; setMimeTypes: (m: string) => unknown };
        Action: { PICKED: string; CANCEL: string };
      };
    };
  }
}
interface PickerBuilder {
  setOAuthToken(t: string): PickerBuilder;
  setDeveloperKey(k: string): PickerBuilder;
  setAppId(id: string): PickerBuilder;
  addView(v: unknown): PickerBuilder;
  setCallback(cb: (d: PickerData) => void): PickerBuilder;
  setTitle(t: string): PickerBuilder;
  build(): { setVisible(v: boolean): void };
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

export function DrivePickerButton({ assignmentId }: { assignmentId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  if (!CLIENT_ID || !API_KEY) {
    return (
      <button type="button" className="btn btn-ghost" disabled title="Set NEXT_PUBLIC_GOOGLE_CLIENT_ID and NEXT_PUBLIC_GOOGLE_API_KEY to enable">
        <DriveLogo /> Google Drive
      </button>
    );
  }

  async function open() {
    setMsg("");
    setBusy(true);
    try {
      await Promise.all([loadScript("https://accounts.google.com/gsi/client"), loadScript("https://apis.google.com/js/api.js")]);
      await new Promise<void>((r) => window.gapi!.load("picker", () => r()));
      const token = await new Promise<string>((resolve, reject) => {
        const client = window.google!.accounts.oauth2.initTokenClient({
          client_id: CLIENT_ID!,
          scope: "https://www.googleapis.com/auth/drive.file",
          callback: (r) => (r.access_token ? resolve(r.access_token) : reject(new Error(r.error || "Sign-in cancelled"))),
        });
        client.requestAccessToken();
      });
      const g = window.google!.picker;
      const view = new g.DocsView();
      view.setIncludeFolders(true);
      view.setMimeTypes("application/pdf,text/plain,application/vnd.google-apps.document");
      let builder = new g.PickerBuilder().setOAuthToken(token).setDeveloperKey(API_KEY!).addView(view).setTitle("Pick your assignment file");
      if (APP_ID) builder = builder.setAppId(APP_ID);
      builder
        .setCallback(async (data) => {
          if (data.action === g.Action.PICKED && data.docs?.[0]) {
            const d = data.docs[0];
            setMsg(`Submitting ${d.name}…`);
            const res = await submitFromDrive(assignmentId, d.id, d.name, d.mimeType, token);
            setMsg(res.error ?? `Submitted ${d.name} from Drive ✓`);
            setBusy(false);
            router.refresh();
          } else if (data.action === g.Action.CANCEL) {
            setBusy(false);
          }
        })
        .build()
        .setVisible(true);
    } catch (e) {
      setMsg((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="btn btn-ghost" onClick={open} disabled={busy}>
        <DriveLogo /> {busy ? "Opening Drive…" : "Pick from Google Drive"}
      </button>
      {msg && <span className="w-full text-xs text-muted">{msg}</span>}
    </>
  );
}

function DriveLogo() {
  return (
    <svg width="16" height="16" viewBox="0 0 87.3 78" aria-hidden>
      <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da" />
      <path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47" />
      <path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.5l5.85 11.5z" fill="#ea4335" />
      <path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d" />
      <path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc" />
      <path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00" />
    </svg>
  );
}
