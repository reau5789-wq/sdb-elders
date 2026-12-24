/* ================================================================
   서울동북노회장로회 앱 설정
   ================================================================ */
window.APP_CONFIG = {
  appName: '서울동북노회장로회',
  fullName: '대한예수교장로회 서울동북노회 장로회',
  version: '1.9.1',
  copyright: 'ⓒ2026 Barista of Soul, All Rights Reserved.',

  /* 'demo' = 이 휴대폰(브라우저) 안에서만 저장되는 체험 모드
     'live' = Firebase에 연결된 실제 운영 모드 (아래 firebase 항목 입력 후) */
  mode: 'live',

  /* 맨 처음 관리자 — 이 이메일(구글 로그인)로 가입하면 승인 없이 바로 관리자가 됩니다.
     보안 규칙(firebase/firestore.rules)에도 같은 이메일이 들어 있습니다. */
  ownerEmail: 'reau5789@gmail.com',

  /* 새 가입 신청이 오면 관리자 휴대폰으로 푸시 알림 (무료 ntfy 앱)
     관리자는 휴대폰에 'ntfy' 앱을 설치하고, 아래 주제 이름을 구독하면 됩니다.
     주제 이름은 비밀번호처럼 다른 사람에게 알려 주지 마세요. 알림 내용에 개인정보는 넣지 않습니다. */
  adminPush: { ntfyTopic: 'sdb-elders-b11f622b41' },

  /* 앱 주소 (승인 문자·알림에 들어갑니다) */
  appUrl: 'https://reau5789-wq.github.io/sdb-elders/',

  login: { email: true, google: true, kakao: false, kakaoProviderId: 'oidc.kakao' },

  /* Firestore 안에서 이 모임의 자료가 저장되는 이름 */
  orgId: 'sdb',

  /* Firebase 콘솔 > 프로젝트 설정 > 내 앱(웹)에서 복사해 붙여넣기 */
  firebase: {
    apiKey: 'AIzaSyBY3LYbiNMbKmtKUiuLOUX7wVFv2oQvQ_E',
    authDomain: 'sdb-elders.firebaseapp.com',
    projectId: 'sdb-elders',
    storageBucket: 'sdb-elders.firebasestorage.app',
    messagingSenderId: '92462633261',
    appId: '1:92462633261:web:615c5321c577adeabac3a4'
  },

  /* 노회 시찰 (순서대로 보입니다) */
  sichals: ['가화시찰', '구리시찰', '남양주시찰', '동남시찰', '동부시찰'],

  /* 가입할 때 고르는 장로 구분 */
  elderTypes: ['시무장로', '은퇴장로', '협동장로', '원로장로'],

  /* 관리자가 회원에게 붙여 주는 장로회 직책 (명부 맨 위에 나옵니다) */
  offices: ['회장', '직전회장', '선임부회장', '부회장', '감사', '총무', '부총무', '서기', '부서기', '회계', '부회계', '전회장'],

  /* 게시판 분류 */
  boards: [
    {id: 'share', name: '나눔'},
    {id: 'prayer', name: '기도제목'},
    {id: 'family', name: '경조사'}
  ],

  /* 사진: 한 글에 최대 몇 장, 한 장을 몇 픽셀까지 줄일지 (Firestore 무료 요금제에 맞춘 값) */
  photo: { max: 3, size: 1080, quality: 0.72 }
};
