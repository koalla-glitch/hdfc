# (사)청주흥덕FC 꿈나무 장학회 홈페이지

빌드 도구 없는 순수 정적 사이트(HTML/CSS/JS) + Supabase 백엔드. PWA(설치형 웹앱) 지원.
이 폴더(`HEUNGDEOK FC`, git 저장소)가 작업 기준 폴더다. 상위 폴더 `C:\흥덕FC`의 파일은 옛 원본이므로 수정하지 않는다.

## 배포
- GitHub `koalla-glitch/hdfc` (공개 저장소) → GitHub Pages: https://koalla-glitch.github.io/hdfc/
- `main`에 push하면 곧바로 실제 사이트에 반영된다. 저장소가 공개이므로 비밀정보를 커밋하지 말 것.

## 실행
- 로컬 미리보기: `python -m http.server 8000` → http://localhost:8000 (`.claude/launch.json`의 `site`)
- `file://`로 열면 서비스워커·Supabase 호출이 제대로 동작하지 않으므로 반드시 로컬 서버로 확인.

## 파일 구조
| 파일 | 역할 |
|---|---|
| `index.html` | 홈. `site_stats()` RPC로 통계, `notices` 최근 3건 표시 |
| `about-*.html`, `apply.html`, `donate.html`, `program.html` | 정적 안내 페이지 |
| `news.html`, `story.html`, `archive.html` | `public.js`가 `#dyn[data-kind]` 요소에 Supabase 데이터를 불러와 렌더링 |
| `admin.html` | 관리자 페이지(로그인 후 장학생·후원자·공지·자료·통계 관리) |
| `site.js` | 공통 헤더/메뉴/푸터, 안내 팝업 등 (로고가 base64로 내장돼 파일이 큼) |
| `public.js` | 공개 게시판 목록 로더 |
| `style.css` | 공통 스타일 (CSS 변수 `--bg2`, `--line`, `--mute` 등) |
| `config.js` | Supabase URL + publishable(anon) 키. **service_role 키는 절대 넣지 말 것** |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | PWA. 서비스워커는 네트워크 우선 캐시 |
| `db/setup.sql` | Supabase SQL Editor에서 실행하는 스키마·RLS 정책 (사이트에는 배포 불필요) |

## Supabase
- 테이블: `scholars`, `donors`(관리자 전용), `stories`, `files`, `notices`(공개 읽기), `admins`, `visit_days`
- 함수: `is_admin()`, `site_stats()`, `track_visit(bool)` / 스토리지 버킷 `media`
- 관리자 권한은 `admins` 테이블에 `auth.users.id`를 넣어 부여.
- ⚠️ 코드에서 쓰지만 `db/setup.sql`에 정의가 없는 것: `settings` 테이블(admin.html, 후원자 열 순서 저장), `files_public` 뷰(public.js). Supabase에는 이미 만들어져 있을 수 있으니 변경 전 확인.

## 작업 규칙
- 한국어 사이트. 문구·주석은 한국어로.
- 사용자 입력을 HTML에 넣을 때는 기존 `esc()` 함수로 이스케이프.
- 개인정보(장학생·후원자 이름/전화)는 공개 페이지에 노출 금지. 공개 수치는 `site_stats()` 같은 집계 함수로만.
- 정적 파일을 크게 바꾸면 `sw.js`의 캐시 이름(`fc-v1`)을 올리는 것을 고려.
- `admin.html`은 `config.js?v=3`처럼 버전 쿼리를 쓴다. `config.js` 변경 시 함께 올릴 것.
