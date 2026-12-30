/* 안내 페이지(/lost/)를 깃허브 페이지가 찾는 404.html 자리에 놓는다.
   Next 14.0은 최상위 레이아웃이 둘이면 404를 자기 기본 화면으로 만들어 두기 때문이다. npm run build 뒤에 저절로 돈다 */
import { copyFileSync } from "node:fs";

for (const place of ["404.html", "404/index.html"]) copyFileSync("out/lost/index.html", `out/${place}`);
