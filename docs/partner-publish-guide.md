# partner 페이지 직접 게시 안내 (마음디자인랩 담당자용)

`www.mdl.kr/partner` 의 내용(글, 사진)을 직접 고쳐서 올리는 방법입니다.
올리면 바로 공개되지 않고, **미리보기 주소로 확인한 뒤 승인되면 공개**됩니다.

## 0. 준비 (처음 한 번)
1. GitHub 가입: https://github.com (무료)
2. GitHub 아이디를 알려주시면 저장소에 초대드립니다. 메일의 초대를 수락하세요.
3. 컴퓨터에 Git을 설치해 쓰는 방법도 있지만, **웹 브라우저만으로도 올릴 수 있습니다** (아래 A).
   설치나 사용법이 막히면 Claude, ChatGPT 같은 AI에게
   "GitHub에서 파일 올리고 Pull Request 만드는 법을 알려줘"라고 물어보면서 진행하셔도 됩니다.

## A. 웹에서 올리기 (설치 불필요, 추천)
1. https://github.com/reshw/mdl 접속 → `partner` 폴더 열기
2. 고칠 파일 클릭 → 연필 아이콘(Edit) 으로 수정, 또는 `Add file > Upload files` 로 사진 올리기
   - 사진은 `partner/images/` 안에, 파일 이름은 기존과 같게 하면 교체됩니다.
3. 아래쪽 저장 칸에서 **"Create a new branch for this commit and start a pull request"** 선택
4. `Propose changes` → `Create pull request`
5. 잠시 뒤 PR 화면에 Vercel의 **Preview 주소**가 생깁니다. 눌러서 `/partner/` 모양을 확인하세요.
6. 확인 요청은 PR에 댓글로 남기면 됩니다. 승인되면 `Merge` 되어 www.mdl.kr/partner 에 반영됩니다.

## B. 내 컴퓨터에서 올리기 (git 설치)
1. Git 설치: https://git-scm.com → `git clone https://github.com/reshw/mdl.git`
2. 브랜치 만들기: `git checkout -b partner-edit`
3. `partner` 폴더 안의 파일만 수정
4. `git add partner` → `git commit -m "partner 수정"` → `git push -u origin partner-edit`
5. GitHub에서 Pull Request 생성 (A의 5번부터 동일)

## 지켜주실 점
- 수정은 `partner` 폴더 안에서만 해주세요. 다른 폴더는 홈페이지 본체입니다.
- `partner/index.html` 의 `noindex` (검색 제외) 줄은 지우지 마세요.
- 사진 경로가 `/partner/` 로 시작하므로 폴더 이름은 `partner` 그대로 둬야 합니다.
- 사진은 한 장 300KB 안팎으로 줄여서 올리면 빠릅니다.
