// src/components/insights/Clarity.tsx
import Script from "next/script";

const id = process.env.NEXT_PUBLIC_CLARITY_ID;

export default function Clarity() {
  if (!id || process.env.VERCEL_ENV !== "production") return null;

  return (
    <Script id="ms-clarity" strategy="afterInteractive">
      {`
        if (!/^\\/insights(\\/|$)/.test(location.pathname)) {
          (function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window,document,"clarity","script",${JSON.stringify(id)});

          document.addEventListener("click", function (e) {
            var link = e.target.closest && e.target.closest("a[href]");
            if (!link) return;
            var href = link.href;
            var channel = /^mailto:/.test(href) ? "email"
              : /^tel:/.test(href) ? "phone"
              : /\\/\\/(wa\\.me|api\\.whatsapp\\.com)\\//.test(href) ? "whatsapp"
              : /\\/\\/(www\\.)?instagram\\.com\\//.test(href) ? "instagram"
              : "";
            if (!channel) return;
            window.clarity("event", "contact_click");
            window.clarity("event", "contact_" + channel);
          }, true);
        }
      `}
    </Script>
  );
}