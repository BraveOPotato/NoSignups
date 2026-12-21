import { useRef, useState } from "react";
import {
  CHANGELOG_PAGE_URL,
  DEV_CHANGELOG_URL,
  PROD_CHANGELOG_URL,
} from "../../../constants/fallbackData";
import { renderMarkdown } from "../../../utils/markdown";
import s from "./Changelog.module.css";

type Status = "idle" | "loading" | "success" | "error";

export function Changelog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [markdown, setMarkdown] = useState("");

  async function open() {
    dialogRef.current?.showModal();
    if (status === "success" || status === "loading") return;

    setStatus("loading");
    // Fetched like tools.json, so it is current as soon as a TSR lands on main.
    let text = import.meta.env.DEV ? await loadChangelog(DEV_CHANGELOG_URL) : null;
    text ??= await loadChangelog(PROD_CHANGELOG_URL);

    if (text === null) return setStatus("error");

    // The dialog has its own title, so the file's "# Changelog" is dropped.
    setMarkdown(text.replace(/^# .*\n/, ""));
    setStatus("success");
  }

  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        className={`submit-tool-button ${s.changelogButton}`}
        aria-haspopup="dialog"
        onClick={open}
      >
        <svg aria-hidden="true">
          <use href="/icons-sprite.svg#changelog" />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        className={s.dialog}
        aria-labelledby="changelog-title"
        // Clicks on the backdrop land on the <dialog> itself.
        onClick={(event) => event.target === event.currentTarget && close()}
      >
        <header className={`modal-header ${s.header}`}>
          <h2 id="changelog-title" className="modal-title">
            CHANGELOG
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={close}
            aria-label="Close changelog"
          >
            ✕
          </button>
        </header>

        <div className={s.body} aria-busy={status === "loading"}>
          {status === "success" ? (
            renderMarkdown(markdown)
          ) : status === "error" ? (
            <p className="modal-error">
              Couldn't load the changelog.{" "}
              <a href={CHANGELOG_PAGE_URL} target="_blank" rel="noopener noreferrer">
                Read it on GitHub
              </a>
              .
            </p>
          ) : (
            <p className={s.loading}>Loading…</p>
          )}
        </div>
      </dialog>
    </>
  );
}

async function loadChangelog(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to get the changelog from ${url}`);
    return await res.text();
  } catch (err) {
    console.error(`Couldn't load the changelog from: ${url}`, err);
    return null;
  }
}
