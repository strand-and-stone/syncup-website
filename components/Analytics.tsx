"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

import {
  GA_MEASUREMENT_ID,
  GTM_ID,
  pushDataLayer,
} from "@/lib/gtag";

/**
 * SPA page views: GTM listens via custom event, or gtag gets a fresh config ping.
 */
function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const qs = searchParams?.toString();
    const url = pathname + (qs ? `?${qs}` : "");

    if (GTM_ID) {
      pushDataLayer({
        event: "page_view",
        page_path: url,
        page_location:
          typeof window !== "undefined" ? window.location.href : undefined,
        page_title: typeof document !== "undefined" ? document.title : undefined,
      });
    }
  }, [pathname, searchParams]);

  return null;
}

/**
 * Google Tag Manager takes priority when set (configure GA4 + Ads inside GTM).
 * Otherwise loads gtag.js directly with NEXT_PUBLIC_GA_MEASUREMENT_ID.
 */
export function Analytics() {
  if (GTM_ID) {
    return (
      <>
        <Script id="gtm-dataLayer" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});`}
        </Script>
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
        />
        <Suspense fallback={null}>
          <PageViewTracker />
        </Suspense>
      </>
    );
  }

  if (GA_MEASUREMENT_ID) {
    return (
      <>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}', {
  send_page_view: true,
  allow_google_signals: false,
  allow_ad_personalization_signals: false
});
document.addEventListener("click", function (event) {
  var node = event.target;
  if (!node) return;
  if (node.nodeType !== 1) node = node.parentElement;
  if (!node || typeof node.closest !== "function") return;
  var anchor = node.closest("a");
  if (!anchor) return;
  var href = anchor.getAttribute("href") || "";
  var appStore = false;
  if (href.indexOf("itms-apps:") === 0) {
    appStore = true;
  } else {
    try {
      var host = new URL(href, window.location.href).hostname.toLowerCase();
      appStore = host === "apps.apple.com" || host === "itunes.apple.com";
    } catch (e) {
      appStore = false;
    }
  }
  if (!appStore || typeof window.gtag !== "function") return;
  var linkLocation = anchor.getAttribute("data-link-location");
  if (!linkLocation) {
    linkLocation = window.location.pathname.indexOf("/blog/") === 0 ? "blog" : "body";
  }
  window.gtag("event", "app_store_tap", {
    link_location: linkLocation,
    page_path: window.location.pathname
  });
});
          `.trim()}
        </Script>
        <Suspense fallback={null}>
          <PageViewTracker />
        </Suspense>
      </>
    );
  }

  return null;
}
