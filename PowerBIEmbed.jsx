import { useEffect, useRef, useState } from "react";

// Option A — Power BI Embedded SDK (recommended for production)
// npm install powerbi-client
// import * as pbi from "powerbi-client";
// const powerbi = new pbi.service.Service(pbi.factories.hpmFactory, pbi.factories.wpmpFactory, pbi.factories.routerFactory);

// Option B — Direct iframe (simpler, used here as default)
// Replace EMBED_URL with your actual Power BI embed URL from:
// powerbi.microsoft.com → Report → File → Embed Report → Website or portal

const FALLBACK_URL =
  "https://app.powerbi.com/reportEmbed?reportId=YOUR_REPORT_ID&autoAuth=true&ctid=YOUR_TENANT_ID";

export default function PowerBIEmbed({ embedUrl, embedToken, reportId, onLoad }) {
  const iframeRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  const url = embedUrl || FALLBACK_URL;

  // When you have the SDK + backend token, replace iframe with SDK embed:
  // useEffect(() => {
  //   if (!embedToken || !reportId) return;
  //   const config = {
  //     type: "report",
  //     id: reportId,
  //     embedUrl: embedUrl,
  //     accessToken: embedToken,
  //     tokenType: pbi.models.TokenType.Embed,
  //     settings: { navContentPaneEnabled: false, filterPaneEnabled: true },
  //   };
  //   powerbi.embed(containerRef.current, config);
  // }, [embedToken]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", minHeight: 520 }}>
      {!loaded && (
        <div style={{
          position: "absolute", inset: 0, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", background: "#0f1117", gap: 12,
        }}>
          <div style={{ width: 36, height: 36, border: "3px solid #F2C94C", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <span style={{ color: "#888", fontSize: 13 }}>Loading Power BI report...</span>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}
      <iframe
        ref={iframeRef}
        src={url}
        title="Power BI Report"
        width="100%"
        height="100%"
        style={{ border: "none", minHeight: 520, opacity: loaded ? 1 : 0, transition: "opacity 0.4s" }}
        allowFullScreen
        onLoad={() => { setLoaded(true); onLoad?.(); }}
      />
    </div>
  );
}
