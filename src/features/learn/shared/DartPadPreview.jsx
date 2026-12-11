import React, { useEffect, useRef, useState } from "react";

const DARTPAD_ORIGIN = "https://dartpad.dev";

/**
 * Runs Flutter UI code in an embedded DartPad (the official Dart/Flutter
 * playground). DartPad posts {type: "ready"} once loaded; we answer with
 * {type: "sourceCode"} and `run=true` makes it compile and run the code.
 * Later runs re-send the code to the same frame instead of reloading it.
 */
export default function DartPadPreview({ code, runId, light = false }) {
  const frameRef = useRef(null);
  const codeRef = useRef(code);
  const [ready, setReady] = useState(false);

  codeRef.current = code;

  // The theme is fixed per frame — changing the src would reload DartPad.
  const [src] = useState(
    () => `${DARTPAD_ORIGIN}/?embed=true&run=true&theme=${light ? "light" : "dark"}`,
  );

  useEffect(() => {
    function handleMessage(event) {
      if (event.origin !== DARTPAD_ORIGIN) return;
      if (event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type !== "ready") return;
      setReady(true);
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    frameRef.current?.contentWindow?.postMessage(
      { type: "sourceCode", sourceCode: codeRef.current },
      DARTPAD_ORIGIN,
    );
  }, [ready, runId]);

  // Below 866px DartPad uses its phone layout, which jumps to the Output tab
  // when a run starts. The viewport is kept narrower than that (see CSS) and
  // crops off the Code/Output tab bar, so only the app and console show.
  return (
    <div className="dartpad-preview">
      <div className="dartpad-preview-viewport">
        {!ready && (
          <p className="dartpad-preview-status">
            Loading Flutter… the first run can take 10–20 seconds.
          </p>
        )}
        <iframe
          ref={frameRef}
          title="Flutter app preview"
          src={src}
          allow="clipboard-write"
          referrerPolicy="no-referrer"
          className={`dartpad-preview-frame ${ready ? "is-ready" : ""}`}
        />
      </div>
      <small className="dartpad-preview-note">
        Runs on dartpad.dev. Edit the code and press Run again to update the
        app; errors appear under the app.
      </small>
    </div>
  );
}
