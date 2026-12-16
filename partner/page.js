// Small renderer for the <template id="page"> in index.html.
// Supports {{value}}, <sc-if value>, <sc-for list as> and onClick="{{handler}}".
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(patch, done) {
    this.state = Object.assign({}, this.state, patch);
    render();
    if (done) done();
  }
}

function lookup(scope, path) {
  return path.trim().split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, scope);
}
function single(text) {
  var m = /^\s*\{\{([^{}]+)\}\}\s*$/.exec(text || '');
  return m ? m[1] : null;
}
function fill(text, scope) {
  return text.replace(/\{\{([^{}]+)\}\}/g, function (_, p) { var v = lookup(scope, p); return v == null ? '' : String(v); });
}
function build(node, scope, out) {
  if (node.nodeType === 3) { out.appendChild(document.createTextNode(fill(node.data, scope))); return; }
  if (node.nodeType !== 1) return;
  var tag = node.localName;
  if (tag === 'sc-if') {
    if (lookup(scope, single(node.getAttribute('value')))) buildAll(node, scope, out);
    return;
  }
  if (tag === 'sc-for') {
    var name = node.getAttribute('as');
    (lookup(scope, single(node.getAttribute('list'))) || []).forEach(function (item) {
      var inner = Object.create(scope);
      inner[name] = item;
      buildAll(node, inner, out);
    });
    return;
  }
  var el = node.cloneNode(false);
  Array.prototype.slice.call(node.attributes).forEach(function (a) {
    if (a.name === 'onclick') {
      el.removeAttribute('onclick');
      var fn = lookup(scope, single(a.value));
      if (typeof fn === 'function') el.addEventListener('click', fn);
    } else if (a.value.indexOf('{{') !== -1) {
      el.setAttribute(a.name, fill(a.value, scope));
    }
  });
  buildAll(node, scope, el);
  out.appendChild(el);
}
function buildAll(parent, scope, out) {
  Array.prototype.forEach.call(parent.childNodes, function (n) { build(n, scope, out); });
}

var view;
function render() {
  var app = document.getElementById('app');
  var clickable = function () { return Array.prototype.slice.call(app.querySelectorAll('a,button')); };
  var focused = document.activeElement;
  var index = clickable().indexOf(focused);
  var out = document.createDocumentFragment();
  buildAll(document.getElementById('page').content, view.renderVals(), out);
  app.replaceChildren(out);
  var again = index >= 0 ? clickable()[index] : null;
  if (again && again.textContent === focused.textContent) again.focus({ preventScroll: true });
}

class Component extends DCLogic {
  constructor(p) { super(p); this.state = { cat: 'all', detail: null, news: false, page: 'home' }; }
  renderVals() {
    var run = { status: '운영 중', tagBg: '#FDE3F0', tagFg: '#A31F62' };
    var done = { status: '진행 완료', tagBg: '#E3F1FC', tagFg: '#155A90' };
    var plan = { status: '기획 가능', tagBg: '#F2F1F8', tagFg: '#55546A' };
    var C = { run: '#E5489A', walk: '#3FA9F5', yoga: '#8B5CF6', art: '#C65CE0', org: '#5B7CF0' };
    var L = { run: '러닝', walk: '걷기', yoga: '요가·필라테스', art: '아트·복합', org: '기관·기업' };
    var all = [
      Object.assign({ cat: 'run', length: '대회형', title: '크루 대항 러닝 챌린지', desc: '러닝 크루끼리 정해진 기간 동안 거리와 참여로 겨루는 대회형 챌린지.', who: '러닝 크루, 스포츠 브랜드', app: '자동 기록, 미션 점수, 순위', live: '오프닝, 피날레 동시 출발', poster: true, posterSrc: '/partner/images/never-stop.jpg', posterPos: '72% center', posterShade: 'rgba(28,27,46,0.76)' }, run),
      Object.assign({ cat: 'art', length: '하루 행사', title: '러닝 × 아트 × 요가 웰니스 데이', desc: '달리고, 감상하고, 요가로 마무리하는 하루짜리 복합 세션. 마음디자인랩이 직접 기획하고 진행했습니다.', who: '갤러리, 문화 공간, 브랜드', app: '웹 체크인과 전후 기록 (필요 시 개발)', live: '러닝, 전시 연계, 요가 수업', hasDetail: true, poster: true, posterSrc: '/partner/images/poster.jpg', posterPos: 'center top', posterShade: 'rgba(28,27,46,0.62)' }, done),
      Object.assign({ cat: 'walk', length: '기간형', title: '동네 걷기 챌린지', desc: '동네별로 팀을 꾸려 걸음과 거리를 함께 쌓는 생활 체육 프로그램.', who: '지자체, 보건소', app: '폰 걸음·거리 기록, 동네 순위', live: '오프닝 날 앱 설치 도움' }, plan),
      Object.assign({ cat: 'yoga', length: '기간형', title: '요가·필라테스 하루 한 번 수련', desc: '내가 정한 리듬(주 ○회)으로 하루 한 번의 수련을 기록하고, 크루가 서로 응원하는 챌린지.', who: '지자체 생활체육, 문화 공간, 웰니스 행사', app: '나의 약속, 오늘의 한 번 기록, 크루 피드 응원', live: '오프닝 합동 수련, 마무리 세션', hasDetail: true }, plan),
      Object.assign({ cat: 'org', length: '기간형', title: '체육센터 대항전', desc: '센터끼리 회원 참여를 겨루며 지역 안에서 자연스럽게 홍보합니다.', who: '구립·시립 체육센터', app: '자동 기록, 출석, 센터별 순위', live: '센터 합동 오프닝' }, plan),
      Object.assign({ cat: 'org', length: '기간형', title: '임직원 웰니스 챌린지', desc: '부서 대항으로 함께 걷고 달리며 사내 소통과 건강을 챙깁니다.', who: '기업 인사·ESG 담당', app: '자동 기록, 부서별 순위', live: '사내 요가·러닝 세션' }, plan)
    ].map(function (g) { return Object.assign(g, { color: C[g.cat], catLabel: L[g.cat], ink: g.poster ? '#FFFFFF' : '#1C1B2E', body: g.poster ? '#FFFFFF' : '#55546A', muted: g.poster ? '#F4F3FA' : '#6E6D82', line: g.poster ? 'rgba(255,255,255,0.4)' : '#ECEBF3' }); });
    var selfRef = this;
    var detail = this.state.detail;
    var yogaOpen = detail === 'yoga';
    var page = this.state.page;
    var artOpen = detail === 'art' || page === 'art';
    var goTo = function (id) { return function (e) { if (e && e.preventDefault) e.preventDefault(); selfRef.setState({ page: 'home' }, function () { var el = document.getElementById(id); if (el) el.scrollIntoView({ block: 'start' }); }); }; };
    var openPage = function (name) { return function () { selfRef.setState({ page: name, detail: null, news: false }, function () { var el = document.getElementById('page-top'); if (el) el.scrollIntoView({ block: 'start' }); }); }; };
    all.forEach(function (g) { if (g.hasDetail) { var on = detail === g.cat; g.openLabel = on ? '설명으로 이동' : '자세히 보기'; g.open = function () { selfRef.setState({ detail: g.cat }, function () { var el = document.getElementById(g.cat + '-detail'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); }; } });
    var self = this;
    var cur = this.state.cat;
    var cats = [{ id: 'all', label: '전체' }, { id: 'run', label: '러닝' }, { id: 'walk', label: '걷기' }, { id: 'yoga', label: '요가·필라테스' }, { id: 'art', label: '아트·복합' }, { id: 'org', label: '기관·기업' }].map(function (k) {
      var on = k.id === cur;
      return { label: k.label, bg: on ? '#1C1B2E' : '#FFFFFF', fg: on ? '#FFFFFF' : '#1C1B2E', border: on ? '#1C1B2E' : '#D9D6EA', pick: function () { self.setState({ cat: k.id, detail: (k.id === 'yoga' || k.id === 'art') ? k.id : null }); } };
    });
    return {
      isHome: page === 'home',
      isDetail: page !== 'home',
      isNever: page === 'never',
      isArtPage: page === 'art',
      showPrograms: page !== 'never',
      programsPad: page === 'art' ? '32px 0 24px' : '80px 0',
      goTop: goTo('page-top'),
      goNow: goTo('now'),
      goPrograms: goTo('programs'),
      goApp: goTo('app'),
      goPartner: goTo('partner'),
      openNever: openPage('never'),
      openArt: openPage('art'),
      neverFacts: [
        { k: '일정', v: '2027.1.4 월요일 – 1.24 일요일' },
        { k: '참가', v: '15명이 한 크루' },
        { k: '모집', v: '선착순 200팀 · 3,000명 모집' },
        { k: '피날레', v: '1.24 오전 7시 전국 동시 출발' }
      ],
      neverRoles: [
        { who: '컴포트', what: '대회 주최·운영, 참가 크루 모집' },
        { who: 'CardioXclub', what: '크루 클럽, 기록 연동, 같이 뛰기 접수' }
      ],
      neverSteps: [
        { n: '1주차', title: 'NEVER SKIP', desc: '하루도 빠지지 않기. 크루의 참여일이 점수가 됩니다.', bg: '#FDE3F0', fg: '#A31F62' },
        { n: '2주차', title: 'NEVER ALONE', desc: '같은 시각에 함께 출발하기. 만나서 뛰면 보너스가 붙습니다.', bg: '#EEEAFB', fg: '#4A2FA0' },
        { n: '3주차', title: 'NEVER STOP', desc: '달린 거리만큼 점수가 쌓입니다.', bg: '#E3F1FC', fg: '#155A90' },
        { n: '피날레', title: '전국 동시 출발', desc: '마지막 날 아침, 전국의 크루가 같은 시각에 출발하며 대회를 마칩니다.', bg: '#1C1B2E', fg: '#FFFFFF' }
      ],
      neverApp: [
        { k: '크루 전용 클럽', v: '참가 명단이 확정되면 크루마다 클럽과 초대 링크가 만들어집니다.' },
        { k: '기록 자동 연동', v: '워치(가민, 애플워치, 코로스 등)와 폰 기록을 한곳에 모아 크루와 함께 봅니다.' },
        { k: '같이 뛰기 접수', v: '함께 뛴 사람을 접수하고, 각자 지도 캡처를 붙여 인증합니다.' },
        { k: '개인정보 보호', v: '실명은 신청 명단 확인에만 쓰고, 화면에는 클럽 닉네임만 보입니다.' }
      ],
      neverApply: [
        { k: '팀은 지역에 맞게', v: '동네, 체육센터, 직장, 동호회 등 행사에 맞는 단위로 팀을 꾸립니다.' },
        { k: '기간과 미션은 자유롭게', v: '주최 측 일정과 목적에 맞춰 기간, 규모, 미션을 함께 정합니다.' },
        { k: '현장 행사와 연결', v: '오프닝이나 마무리 모임을 더해 앱과 현장을 하나로 잇습니다.' }
      ],
      showYoga: yogaOpen,
      closeDetail: function () { var c = selfRef.state.detail; selfRef.setState({ detail: null }, function () { var el = document.getElementById('programs'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); },
      showArt: artOpen,
      newsOpen: !!this.state.news,
      newsArrow: this.state.news ? 'rotate(180deg)' : 'none',
      toggleNews: function () { selfRef.setState({ news: !selfRef.state.news }); },
      artFacts: [
        { k: '일시', v: '2026.11.21 토요일 08:30 – 11:30' },
        { k: '장소', v: '청담 더비아갤러리 (복합문화공간)' },
        { k: '규모', v: '10명 이내 파일럿 세션' },
        { k: '전시', v: '황형신 작가 기획전' }
      ],
      artRoles: [
        { who: '마음디자인랩', what: '프로그램 기획·운영, 웹 체크인 설계' },
        { who: '더비아갤러리', what: '공간 제공, 전시 연계' },
        { who: '나디아요가 청담', what: '요가 수업 진행' }
      ],
      artSteps: [
        { n: '01', title: '입장 · 웹 체크인', desc: '종이 명부 대신 스마트폰으로 체크인. 하루 동안 쓸 닉네임과 \u2018오늘 가져가고 싶은 마음\u2019 키워드를 정해 나눕니다.', bg: '#FDE3F0', fg: '#A31F62', hasImg: true, img: '/partner/images/checkin.jpg' },
        { n: '02', title: '5km 러닝', desc: '청담 일대를 함께 달리며 몸을 깨웁니다.', bg: '#FDE3F0', fg: '#A31F62', hasImg: true, img: '/partner/images/run-2.jpg' },
        { n: '03', title: '커피 테이스팅', desc: '달린 뒤 커피 한 잔으로 호흡을 고릅니다.', bg: '#EEEAFB', fg: '#4A2FA0', hasImg: true, img: '/partner/images/coffee.jpg' },
        { n: '04', title: '전시 관람', desc: '황형신 작가의 가구 조형 작품을 도슨트 설명과 함께 감상합니다.', bg: '#EEEAFB', fg: '#4A2FA0', hasImg: true, img: '/partner/images/docent.jpg' },
        { n: '05', title: '나에게 돌아오는 요가', desc: '작품이 놓인 바닥에 매트를 펴고 호흡과 움직임으로 수련합니다. 산칼파(현재형의 다짐)를 스스로 이름 붙여 봅니다.', bg: '#E3F1FC', fg: '#155A90', hasImg: true, img: '/partner/images/yoga-2.jpg' },
        { n: '06', title: '체크아웃 기록', desc: '수련 전과 후의 나를 단어나 문장으로 남기며 하루를 마무리합니다.', bg: '#E3F1FC', fg: '#155A90', hasImg: false, img: '' }
      ],
      artIntent: [
        { k: '공간의 재발견', v: '전시장의 비어 있는 아침 시간을 웰니스 공간으로 바꿔, 공간의 쓰임을 넓혔습니다.' },
        { k: '기록으로 잇기', v: '웹 체크인으로 참가자의 \u2018오늘\u2019을 기록하고, 닉네임과 키워드로 서로를 연결했습니다.' },
        { k: '예술과 웰니스', v: '둘 다 나의 내면을 바라보는 일이라는 관점에서 하나의 흐름으로 설계했습니다.' }
      ],
      artApply: [
        { k: '공간 맞춤 기획', v: '지역 미술관, 박물관, 웰니스센터의 빈 시간과 공간에 맞춰 마음디자인랩이 프로그램을 설계합니다.' },
        { k: '현장 운영', v: '러닝, 전시 연계, 요가 수업까지 가능합니다. 이미 준비된 프로그램이 있다면 협의해 필요한 부분만 함께합니다.' },
        { k: '필요한 기능은 개발', v: '운동 기록처럼 프로그램에 필요한 기능은 카디오가 개발해 함께합니다.' },
        { k: '결과는 데이터로', v: '행사 기간에 쌓인 러닝·수련 기록과 마음가짐을 모아 데이터 리포트로 제공합니다.' }
      ],
      yogaSteps: [
        { n: '01', title: '나의 약속', desc: '시작할 때 주 몇 회 수련할지 스스로 정해요. 더 하는 건 자유, 남과 비교하지 않아요.', color: '#D6307F' },
        { n: '02', title: '오늘의 한 번', desc: '트랙에서 한 칸을 골라 오늘의 수련을 기록해요.', color: '#7B4FE0' },
        { n: '03', title: '크루와 응원', desc: '원하면 크루 피드에 올리고, 도반끼리 응원 문구로 마음을 전해요.', color: '#1F86D6' },
        { n: '04', title: '돌아보기', desc: '행사 마지막 날 나의 기록을 모아 보고, 처음의 약속을 돌아봐요.', color: '#D6307F' }
      ],
      yogaTrack: [
        { k: '아사나', v: '10분 매트 수련, 수업 참여' },
        { k: '호흡', v: '5분 호흡 수련' },
        { k: '명상', v: '5분 앉아 있기, 사바아사나' },
        { k: '봉사', v: '대가 없이 누군가를 돕기' },
        { k: '자기 성찰', v: '오늘의 한 줄, 책 한 쪽' },
        { k: '생활 속 수련', v: '친절하기, 감사 한 가지 적기' }
      ],
      pilatesTrack: [
        { k: '호흡', v: '갈비뼈를 의식하며 깊게 호흡하기' },
        { k: '집중', v: '한 동작을 천천히, 몸에만 집중해서' },
        { k: '조절', v: '매트 루틴 10분, 수업 참여' },
        { k: '중심', v: '앉은 자세에서 코어와 자세 점검' },
        { k: '정확성', v: '적게 하더라도 바르게, 정렬 맞추기' },
        { k: '흐름', v: '동작을 끊지 않고 잇는 짧은 루틴' }
      ],
      recordWays: ['한 줄 소감', '오늘의 기분 고르기', '사진 (선택)', '시계 기록 연결', '함께한 도반 확인'],
      cheers: ['함께해요', '오늘도 매트 위에서', '고생했어요', '내일도 응원해요'],
      cats: cats,
      shown: cur === 'all' ? all : all.filter(function (g) { return g.cat === cur; }),
      crews: [
        { name: 'A 크루', label: '1위', w: '86%', color: '#E5489A' },
        { name: 'B 크루', label: '2위', w: '68%', color: '#8B5CF6' },
        { name: 'C 크루', label: '3위', w: '52%', color: '#3FA9F5' }
      ],
      partners: [
        { title: '지자체 · 보건소', desc: '지역 미술관·박물관·웰니스 공간을 활용한 맞춤 프로그램과 결과 리포트', color: '#3FA9F5' },
        { title: '체육센터', desc: '센터 대항전으로 회원 유지와 지역 홍보', color: '#5B7CF0' },
        { title: '스포츠 · 웰니스 브랜드', desc: '대회 주최와 리워드 협찬으로 고객 만나기', color: '#E5489A' },
        { title: '기업', desc: '임직원 부서 대항 웰니스 챌린지', color: '#8B5CF6' },
        { title: '문화 공간 · 갤러리', desc: '러닝, 아트, 요가를 잇는 복합 세션', color: '#C65CE0' }
      ]
    };
  }
}

view = new Component();
render();
