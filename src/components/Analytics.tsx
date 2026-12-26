import Script from "next/script";

const ID = "G-5EJE6T0G6V";

/** 방문 통계(Google Analytics). 두 레이아웃이 함께 쓴다 */
export default function Analytics() {
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${ID}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${ID}');
        `}
      </Script>
    </>
  );
}
