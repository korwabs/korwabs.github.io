/** 고른 언어를 적어 두는 자리 */
export const LANGUAGE_STORE = "wabs-lang";

/** 화면을 그리기 전에 언어를 정하는 짧은 스크립트(layout.tsx가 머리에 넣는다).
    주소의 ?lang=이 먼저이고, 다음은 지난번에 고른 언어다. 둘 다 없으면 한국어로 시작하되,
    브라우저가 쓰는 언어에 한국어가 하나도 없는 사람에게만 영어를 보인다.
    검색 로봇은 언어 목록이 늘 영어여서 셈에 넣지 않는다 */
export const LANGUAGE_START = `(function () {
  var root = document.documentElement, asked = new URLSearchParams(location.search).get("lang"), kept = null;
  try {
    if (asked) localStorage.setItem("${LANGUAGE_STORE}", asked === "en" ? "en" : "ko");
    kept = localStorage.getItem("${LANGUAGE_STORE}");
  } catch (e) {}
  var chosen = asked || kept;
  var stranger = !/(^|,)ko\\b/i.test((navigator.languages || ["ko"]).join()) && !/bot|crawl|spider/i.test(navigator.userAgent);
  if (chosen ? chosen === "en" : stranger) {
    root.lang = "en";
    root.dataset.turning = "";
    setTimeout(function () { delete root.dataset.turning; }, 2500);
  }
})()`;
