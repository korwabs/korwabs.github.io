"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { LanguageSwitch, useCopy } from "./language";
import s from "./TopBar.module.css";

export const MENU = ["wabstoa", "novan", "work", "company", "contact"] as const;

/** 마우스가 없거나 좁은 화면. 메뉴 단추를 보이고 아래로 펼친다(TopBar.module.css와 같은 조건) */
const DROPS = "(hover:none),(max-width:900px)";
/** 스치듯 벗어났을 때 바로 닫히지 않게 기다리는 시간 */
const LINGER = 280;
const SHOWN = "wabs-menu-shown";

/** 머리가 어두운 구역 위에 있는가. 구역 위로 차오른 물까지 그 구역으로 본다 */
function isOverDark(line: number) {
  let dark = true;
  document.querySelectorAll("main > section, main > footer").forEach((section) => {
    const water = section.querySelector<HTMLElement>(":scope > canvas[data-surface]");
    const top = section.getBoundingClientRect().top - (water ? water.offsetHeight * 0.6 : 0);
    if (top < line) dark = section.classList.contains("dk");
  });
  return dark;
}

/** 낱말 하나로 접혀 있다가 손을 올리거나 초점이 오면 펼쳐지는 머리 */
export default function TopBar() {
  const { nav, menu } = useCopy();
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
  const timer = useRef<number>();
  const byFinger = useRef(false);
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(true);

  const show = useCallback(() => {
    clearTimeout(timer.current);
    setOpen(true);
  }, []);
  const hide = useCallback((after = 0) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), after);
  }, []);

  /* 아래 구역의 밝기에 따라 색을 바꾼다 */
  useEffect(() => {
    let asked = 0;
    const look = () => {
      asked = 0;
      setDark(isOverDark(42));
    };
    const ask = () => {
      asked = asked || requestAnimationFrame(look);
    };
    look();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(asked);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, [path]);

  /* 페이지를 넘기면 접는다. 마우스가 아직 위에 있으면 그대로 둔다 */
  useEffect(() => {
    if (!bar.current?.matches(":hover") || matchMedia(DROPS).matches) hide();
  }, [path, hide]);

  /* 여기에 메뉴가 있다는 것을 첫 방문에 한 번만 보인다 */
  useEffect(() => {
    if (matchMedia(`${DROPS},(prefers-reduced-motion:reduce)`).matches) return;
    try {
      if (sessionStorage.getItem(SHOWN)) return;
      sessionStorage.setItem(SHOWN, "1");
    } catch {
      return;
    }
    const start = setTimeout(() => {
      show();
      hide(2200);
    }, 700);
    const stop = () => {
      clearTimeout(start);
      if (!bar.current?.matches(":hover, :focus-within")) hide();
    };
    addEventListener("scroll", stop, { once: true, passive: true });
    return () => {
      clearTimeout(start);
      removeEventListener("scroll", stop);
    };
  }, [show, hide]);

  /* 펼친 머리는 바깥을 누르거나 Esc를 누르면 접힌다. 사파리는 단추를 눌러도 초점을 주지 않아 창 전체에서 듣는다 */
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && hide();
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (bar.current?.contains(document.activeElement))
        bar.current.querySelector<HTMLElement>(matchMedia(DROPS).matches ? "button" : "a")?.focus();
      hide();
    };
    addEventListener("pointerdown", outside);
    addEventListener("keydown", escape);
    return () => {
      removeEventListener("pointerdown", outside);
      removeEventListener("keydown", escape);
    };
  }, [open, hide]);

  /* 넓은 화면을 손가락으로 누르면, 첫 번째는 펼치고 두 번째에 홈으로 간다 */
  const onBrand = (e: MouseEvent) => {
    if (!byFinger.current || open || matchMedia(DROPS).matches) return;
    e.preventDefault();
    show();
  };

  return (
    <header
      ref={bar}
      className={s.bar}
      data-open={open || undefined}
      data-over={dark ? "dark" : "light"}
      onPointerDown={(e) => (byFinger.current = e.pointerType !== "mouse")}
      onPointerEnter={(e) => e.pointerType === "mouse" && !matchMedia(DROPS).matches && show()}
      onPointerLeave={(e) => e.pointerType === "mouse" && !matchMedia(DROPS).matches && hide(LINGER)}
      onFocus={(e) => e.target.matches(":focus-visible") && !matchMedia(DROPS).matches && show()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.matches(":hover") && hide()}
    >
      <Link className={s.brand} href="/" aria-expanded={open} aria-controls="menu" onClick={onBrand}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/landing/logo.webp" width={30} height={30} alt="" />
        WABS
      </Link>
      <button
        className={s.toggle}
        aria-expanded={open}
        aria-controls="menu"
        aria-label={open ? menu.close : menu.open}
        onClick={() => (open ? hide() : show())}
      >
        <i />
        <i />
      </button>
      <div id="menu" className={s.menu}>
        <div className={s.row}>
          <nav aria-label={menu.name}>
            <ul>
              {MENU.map((id, i) => (
                <li key={id} style={{ "--i": i } as CSSProperties}>
                  <Link href={`/${id}/`} aria-current={path.startsWith(`/${id}`) ? "page" : undefined}>
                    {nav[id]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <LanguageSwitch className={s.lang} />
        </div>
      </div>
    </header>
  );
}
