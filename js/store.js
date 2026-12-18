/* ================================================================
   데이터 저장소
   - DemoStore     : 체험 모드. 이 휴대폰(브라우저)에만 저장됩니다.
   - FirebaseStore : 실제 운영. 모든 회원이 같은 자료를 봅니다.
   두 저장소는 함수 이름이 같아서 화면 코드는 그대로 씁니다.
   Firestore 경로: orgs/{orgId}/{members|notices|posts|comments|photos|events|files|notifications}
   ================================================================ */
(function () {
  const C = window.APP_CONFIG;
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const nowIso = () => new Date().toISOString();
  const byNew = (a, b) => (b.createdAt || '').localeCompare(a.createdAt || '');
  const noticeSort = (a, b) => ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || byNew(a, b);
  const ls = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------------- 체험 모드 ---------------- */
  function DemoStore() {
    const KEY = 'sdb_demo_v1';
    let db;
    const d = (days, h = 10) => { const x = new Date(); x.setDate(x.getDate() + days); x.setHours(h, 0, 0, 0); return x.toISOString(); };
    const day = days => d(days).slice(0, 10);
    const seed = () => {
      const M = [
        ['m01', '유정무', '동부광성생명샘', '시무장로', '총무', true],
        ['m02', '김장로', '마석', '시무장로', '회장'],
        ['m03', '이장로', '교문제일', '시무장로', '부회장'],
        ['m04', '박장로', '가평', '시무장로', '서기'],
        ['m05', '최장로', '다산', '시무장로', '회계'],
        ['m06', '정장로', '월산', '은퇴장로', '전회장'],
        ['m07', '강장로', '동부광성', '시무장로'],
        ['m08', '조장로', '별내동천', '시무장로'],
        ['m09', '윤장로', '광릉내', '협동장로'],
        ['m10', '장장로', '갈매숲', '시무장로'],
        ['m11', '임장로', '검배', '시무장로'],
        ['m12', '한장로', '설악중앙', '은퇴장로']
      ].map(([id, name, church, type, office, admin], i) => ({id, name, church, type, office: office || '', phone: '010-0000-' + String(1001 + i),
        status: 'approved', admin: !!admin, createdAt: d(-60 + i)}));
      M.push({id: 'm13', name: '신장로', church: '경천', type: '시무장로', office: '', phone: '010-0000-1013', status: 'pending', admin: false, createdAt: d(-1)});
      M.push({id: 'm14', name: '오장로', church: '등대', type: '협동장로', office: '', phone: '010-0000-1014', status: 'pending', admin: false, createdAt: d(0, 8)});
      return {
        me: null,
        members: M,
        notices: [
          {id: 'n1', title: '서울동북노회장로회 앱을 시작합니다', body: '장로님들, 평안하십니까.\n이제 공지·일정·나눔을 이 앱에서 함께 보실 수 있습니다.\n글자가 작으시면 [더보기 › 글자 크기]에서 크게 바꾸실 수 있습니다.\n\n(체험용 예시 글입니다)', pinned: true, urgent: false, author: '유정무', createdAt: d(-3)},
          {id: 'n2', title: '12월 월례회 및 송년 모임 안내', body: '일시와 장소는 [일정]에서 확인하시고 참석 여부를 눌러 주세요.\n\n(체험용 예시 글입니다)', pinned: false, urgent: false, author: '유정무', createdAt: d(-2)}
        ],
        posts: [
          {id: 'p1', cat: 'prayer', title: '성탄절 연합 찬양 준비를 위해', body: '각 교회 성탄 준비가 은혜 가운데 진행되도록 함께 기도 부탁드립니다.\n\n(체험용 예시 글입니다)', uid: 'm03', name: '이장로', church: '교문제일', photoCount: 0, commentCount: 1, createdAt: d(-1, 15)},
          {id: 'p2', cat: 'share', title: '지난 주 시찰 연합 봉사 사진입니다', body: '추운 날씨에도 함께해 주신 장로님들께 감사드립니다.\n\n(체험용 예시 글 — 실제로는 사진을 3장까지 올리실 수 있습니다)', uid: 'm04', name: '박장로', church: '가평', photoCount: 0, commentCount: 0, createdAt: d(-2, 20)},
          {id: 'p3', cat: 'family', title: '[알림] 예시 — 경조사 안내 형식', body: '경조사는 이렇게 올려 주시면 됩니다.\n· 내용:\n· 일시:\n· 장소:\n· 연락처:\n\n(체험용 예시 글입니다)', uid: 'm01', name: '유정무', church: '동부광성생명샘', photoCount: 0, commentCount: 0, createdAt: d(-4)}
        ],
        comments: [
          {id: 'c1', postId: 'p1', uid: 'm05', name: '최장로', church: '다산', body: '함께 기도하겠습니다. 아멘.', createdAt: d(-1, 17)}
        ],
        photos: {},
        events: [
          {id: 'e1', title: '12월 월례회 · 송년 모임', date: day(7), time: '11:00', place: '동부광성생명샘교회 (예시)', important: true, attend: {m02: 'y', m03: 'y', m05: 'n'}},
          {id: 'e2', title: '신년 하례회', date: day(28), time: '11:00', place: '장소 미정 (예시)', important: false, attend: {}},
          {id: 'e3', title: '1월 월례회', date: day(40), time: '11:00', place: '장소 미정 (예시)', important: false, attend: {}}
        ],
        files: [
          {id: 'f1', title: '장로회 회칙 (예시)', url: 'https://drive.google.com/', memo: '구글 드라이브에 올린 파일 링크를 연결합니다', createdAt: d(-10)},
          {id: 'f2', title: '2026년 회의록 모음 (예시)', url: 'https://drive.google.com/', memo: '', createdAt: d(-5)}
        ],
        youtube: [],
        notifications: [],
        read: []
      };
    };
    const save = () => ls.set(KEY, db);
    const load = () => { db = ls.get(KEY, null); if (!db) { db = seed(); save(); } };
    load();
    const notify = (to, title, body, link) => db.notifications.unshift({id: newId(), to, title, body, link, readBy: [], createdAt: nowIso()});
    const me = () => db.me;
    const syncMe = () => { if (db.me) { const m = db.members.find(x => x.id === db.me.id); if (m) db.me = {...m}; } };

    return {
      mode: 'demo',
      async init() {},
      async currentUser() { syncMe(); return db.me; },
      async demoLogin(kind) {
        db.me = {...db.members.find(m => m.id === (kind === 'admin' ? 'm01' : 'm07'))};
        save(); return db.me;
      },
      async signup(p) { const m = {...p, id: newId(), status: 'pending', admin: false, office: '', createdAt: nowIso()}; db.members.unshift(m); db.me = m; notify('admin', '새 가입 신청', `${p.church} ${p.name} ${p.type}`, 'admin/members'); save(); return m; },
      async refreshMe() { syncMe(); save(); return db.me; },
      async updateMe(patch) { const m = db.members.find(x => x.id === db.me.id); Object.assign(m, patch); syncMe(); save(); return db.me; },
      async logout() { db.me = null; save(); },
      async withdraw() { db.members = db.members.filter(m => m.id !== db.me.id); db.me = null; save(); },
      async resetDemo() { localStorage.removeItem(KEY); load(); },
      isSignedIn() { return false; }, authName() { return ''; }, authEmail() { return ''; }, providerId() { return ''; },
      async socialSignIn() { throw new Error('체험 모드에서는 쓸 수 없습니다'); },
      async emailSignIn() { throw new Error('체험 모드'); }, async emailSignUp() { throw new Error('체험 모드'); }, async resetPassword() {},

      /* 회원 */
      async listMembers(status) { return db.members.filter(m => !status || m.status === status); },
      async setMemberStatus(id, status) {
        const m = db.members.find(x => x.id === id); if (!m) return; m.status = status;
        notify(id, status === 'approved' ? '가입이 승인되었습니다' : '가입 신청이 반려되었습니다', C.appName, 'home'); save();
      },
      async setMember(id, patch) { const m = db.members.find(x => x.id === id); if (m) Object.assign(m, patch); syncMe(); save(); },
      async removeMember(id) { db.members = db.members.filter(m => m.id !== id); save(); },

      /* 공지 */
      async listNotices() { return db.notices.slice().sort(noticeSort); },
      async addNotice(n) { const x = {...n, id: newId(), author: '관리자', createdAt: nowIso()}; db.notices.unshift(x); notify('*', (n.urgent ? '[긴급] ' : '') + '새 공지', n.title, 'notice/' + x.id); save(); return x; },
      async updateNotice(id, patch) { const n = db.notices.find(x => x.id === id); if (n) Object.assign(n, patch, {updatedAt: nowIso()}); save(); },
      async deleteNotice(id) { db.notices = db.notices.filter(n => n.id !== id); save(); },

      /* 게시판 */
      async listPosts(cat) { return db.posts.filter(p => !cat || p.cat === cat).sort(byNew); },
      async getPost(id) { return db.posts.find(p => p.id === id) || null; },
      async addPost(p, photos) {
        const x = {...p, id: newId(), uid: me().id, name: me().name, church: me().church, photoCount: photos.length, commentCount: 0, createdAt: nowIso()};
        db.posts.unshift(x); photos.forEach((src, i) => db.photos[x.id + '_' + i] = src);
        notify('*', '게시판 새 글', `${me().name} · ${p.title}`, 'post/' + x.id); save(); return x;
      },
      async updatePost(id, patch) { const p = db.posts.find(x => x.id === id); if (p) Object.assign(p, patch, {updatedAt: nowIso()}); save(); },
      async deletePost(id) {
        const p = db.posts.find(x => x.id === id);
        for (let i = 0; i < (p ? p.photoCount : 0); i++) delete db.photos[id + '_' + i];
        db.posts = db.posts.filter(x => x.id !== id); db.comments = db.comments.filter(c => c.postId !== id); save();
      },
      async setPhotos(post, photos) {
        for (let i = 0; i < 10; i++) delete db.photos[post.id + '_' + i];
        photos.forEach((src, i) => db.photos[post.id + '_' + i] = src);
        const p = db.posts.find(x => x.id === post.id); if (p) p.photoCount = photos.length; save();
      },
      async getPhotos(post) { const a = []; for (let i = 0; i < post.photoCount; i++) if (db.photos[post.id + '_' + i]) a.push(db.photos[post.id + '_' + i]); return a; },
      async listComments(postId) { return db.comments.filter(c => c.postId === postId).sort((a, b) => a.createdAt.localeCompare(b.createdAt)); },
      async addComment(postId, body) {
        db.comments.push({id: newId(), postId, uid: me().id, name: me().name, church: me().church, body, createdAt: nowIso()});
        const p = db.posts.find(x => x.id === postId); if (p) { p.commentCount = (p.commentCount || 0) + 1; if (p.uid !== me().id) notify(p.uid, '내 글에 댓글', `${me().name}: ${body.slice(0, 40)}`, 'post/' + postId); }
        save();
      },
      async updateComment(c, body) { const x = db.comments.find(y => y.id === c.id); if (x) { x.body = body; x.updatedAt = nowIso(); } save(); },
      async deleteComment(c) { db.comments = db.comments.filter(x => x.id !== c.id); const p = db.posts.find(x => x.id === c.postId); if (p) p.commentCount = Math.max(0, (p.commentCount || 1) - 1); save(); },

      /* 일정 */
      async listEvents() { return db.events.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)); },
      async addEvent(e) { const x = {...e, id: newId(), attend: {}}; db.events.push(x); notify('*', '새 일정', `${e.date} ${e.title}`, 'calendar'); save(); return x; },
      async updateEvent(id, patch) { const e = db.events.find(x => x.id === id); if (e) Object.assign(e, patch); save(); },
      async deleteEvent(id) { db.events = db.events.filter(e => e.id !== id); save(); },
      async setAttend(id, v) { const e = db.events.find(x => x.id === id); if (!e) return; e.attend = e.attend || {}; if (v) e.attend[me().id] = v; else delete e.attend[me().id]; save(); },

      /* 자료실 */
      async listFiles() { return db.files.slice().sort(byNew); },
      /* 유튜브 설교 채널 */
      async listYoutube() { return (db.youtube = db.youtube || []).slice(); },
      async addYoutube(y) { (db.youtube = db.youtube || []).push({...y, id: newId(), createdAt: nowIso()}); save(); },
      async updateYoutube(id, patch) { const y = (db.youtube || []).find(x => x.id === id); if (y) Object.assign(y, patch); save(); },
      async deleteYoutube(id) { db.youtube = (db.youtube || []).filter(x => x.id !== id); save(); },
      async addFile(f) { db.files.unshift({...f, id: newId(), createdAt: nowIso()}); save(); },
      async updateFile(id, patch) { const f = db.files.find(x => x.id === id); if (f) Object.assign(f, patch, {updatedAt: nowIso()}); save(); },
      async deleteFile(id) { db.files = db.files.filter(f => f.id !== id); save(); },

      /* 알림 */
      async listNotifications() {
        const m = me(); if (!m) return [];
        return db.notifications.filter(n => n.to === '*' || n.to === m.id || (m.admin && m.id === 'm01' && n.to === 'admin')).map(n => ({...n, read: n.readBy.includes(m.id)}));
      },
      async markNotificationsRead() { const m = me(); db.notifications.forEach(n => { if (!n.readBy.includes(m.id)) n.readBy.push(m.id); }); save(); },
      /* 백업: 모든 자료를 한 번에 꺼냅니다 */
      async exportAll(withPhotos) {
        const photos = {};
        if (withPhotos) db.posts.forEach(p => { for (let i = 0; i < (p.photoCount || 0); i++) { const k = p.id + '_' + i; if (db.photos[k]) photos[k] = db.photos[k]; } });
        return {members: db.members, notices: db.notices, posts: db.posts, comments: db.comments, events: db.events, files: db.files, youtube: db.youtube || [], photos};
      },
      async readIds() { return db.read; },
      async markRead(id) { if (!db.read.includes(id)) { db.read.push(id); save(); } }
    };
  }

  /* ---------------- 실제 운영 (Firebase) ---------------- */
  function FirebaseStore() {
    let fs, auth, base, me = null;
    const col = n => base.collection(n);
    const list = async q => (await q.get()).docs.map(d => ({id: d.id, ...d.data()}));
    const notify = (to, title, body, link) => col('notifications').add({to, title, body, link, readBy: [], createdAt: nowIso()}).catch(() => {});
    const FV = () => firebase.firestore.FieldValue;
    const readKey = 'sdb_read_' + C.orgId;
    const daysAgo = d => new Date(Date.now() - d * 864e5).toISOString();

    const api = {
      mode: 'live',
      async init() {
        firebase.initializeApp(C.firebase);
        fs = firebase.firestore(); auth = firebase.auth();
        base = fs.collection('orgs').doc(C.orgId);
        await new Promise(res => { const off = auth.onAuthStateChanged(() => { off(); res(); }); });
        await this.refreshMe();
      },
      isSignedIn() { return !!auth.currentUser; },
      authName() { return (auth.currentUser && auth.currentUser.displayName) || ''; },
      authEmail() { return (auth.currentUser && auth.currentUser.email) || ''; },
      providerId() { const u = auth.currentUser; return u && u.providerData[0] ? u.providerData[0].providerId : ''; },
      async socialSignIn(kind) {
        const provider = kind === 'google' ? new firebase.auth.GoogleAuthProvider() : new firebase.auth.OAuthProvider(C.login.kakaoProviderId);
        if (kind === 'google') provider.setCustomParameters({prompt: 'select_account'});
        else { provider.addScope('openid'); provider.addScope('profile_nickname'); }
        await auth.signInWithPopup(provider);
        return this.refreshMe();
      },
      async emailSignIn(email, pw) { await auth.signInWithEmailAndPassword(email, pw); return this.refreshMe(); },
      async emailSignUp(email, pw) { await auth.createUserWithEmailAndPassword(email, pw); return this.refreshMe(); },
      async resetPassword(email) { auth.languageCode = 'ko'; await auth.sendPasswordResetEmail(email); },
      async currentUser() { return me; },
      async demoLogin() { throw new Error('운영 모드에서는 체험하기를 쓸 수 없습니다.'); },
      async signup(p) {
        const u = auth.currentUser;
        const owner = !!(u.email && u.email.toLowerCase() === C.ownerEmail.toLowerCase() && u.emailVerified);
        const m = {...p, email: u.email || '', office: '', status: owner ? 'approved' : 'pending', admin: owner, createdAt: nowIso()};
        await col('members').doc(u.uid).set(m);
        if (!owner) await notify('admin', '새 가입 신청', `${p.church} ${p.name} ${p.type}`, 'admin/members');
        me = {id: u.uid, ...m}; return me;
      },
      async refreshMe() {
        if (!auth.currentUser) { me = null; return me; }
        const s = await col('members').doc(auth.currentUser.uid).get();
        me = s.exists ? {id: s.id, ...s.data()} : null; return me;
      },
      async updateMe(patch) { await col('members').doc(me.id).update(patch); me = {...me, ...patch}; return me; },
      async logout() { await auth.signOut(); me = null; },
      /* 탈퇴: 회원 정보와 로그인 계정을 함께 지웁니다 */
      async withdraw() {
        if (me) await col('members').doc(me.id).delete().catch(() => {});
        const u = auth.currentUser;
        if (u) { try { await u.delete(); } catch (e) { console.warn('계정 삭제는 다음 로그인 때', e.code); await auth.signOut(); } }
        me = null;
      },
      async resetDemo() {},

      async listMembers(status) { let q = col('members'); if (status) q = q.where('status', '==', status); return list(q); },
      async setMemberStatus(id, status) {
        await col('members').doc(id).update({status});
        await notify(id, status === 'approved' ? '가입이 승인되었습니다' : '가입 신청이 반려되었습니다', C.appName, 'home');
      },
      async setMember(id, patch) { await col('members').doc(id).update(patch); if (me && id === me.id) me = {...me, ...patch}; },
      async removeMember(id) { await col('members').doc(id).delete(); },

      /* 최근 공지 50개 + 필독(고정) 공지 */
      async listNotices() {
        const [recent, pinned] = await Promise.all([
          list(col('notices').orderBy('createdAt', 'desc').limit(50)),
          list(col('notices').where('pinned', '==', true)).catch(() => [])]);
        const seen = new Set(recent.map(n => n.id));
        return recent.concat(pinned.filter(n => !seen.has(n.id))).sort(noticeSort);
      },
      async addNotice(n) {
        const x = {...n, author: '관리자', createdAt: nowIso()};
        const ref = await col('notices').add(x);
        await notify('*', (n.urgent ? '[긴급] ' : '') + '새 공지', n.title, 'notice/' + ref.id);
        return {id: ref.id, ...x};
      },
      async updateNotice(id, patch) { await col('notices').doc(id).update({...patch, updatedAt: nowIso()}); },
      async deleteNotice(id) { await col('notices').doc(id).delete(); },

      /* 최신 글부터 n개를 가져온 뒤 분류는 휴대폰에서 고릅니다 (색인 없이 최신순 보장) */
      async listPosts(cat, n) {
        const rows = await list(col('posts').orderBy('createdAt', 'desc').limit(n || 150));
        return (cat ? rows.filter(p => p.cat === cat) : rows).sort(byNew);
      },
      async getPost(id) { const s = await col('posts').doc(id).get(); return s.exists ? {id: s.id, ...s.data()} : null; },
      async addPost(p, photos) {
        await this.refreshMe();
        const ref = col('posts').doc();
        const x = {...p, uid: me.id, name: me.name, church: me.church, photoCount: photos.length, commentCount: 0, createdAt: nowIso()};
        for (let i = 0; i < photos.length; i++) await col('photos').doc(ref.id + '_' + i).set({uid: me.id, postId: ref.id, src: photos[i]});
        await ref.set(x);
        await notify('*', '게시판 새 글', `${me.name} · ${p.title}`, 'post/' + ref.id);
        return {id: ref.id, ...x};
      },
      async updatePost(id, patch) { await col('posts').doc(id).update({...patch, updatedAt: nowIso()}); },
      async deletePost(id) {
        const p = await this.getPost(id);
        for (let i = 0; i < (p ? p.photoCount : 0); i++) await col('photos').doc(id + '_' + i).delete().catch(() => {});
        const cs = await list(col('comments').where('postId', '==', id));
        await Promise.all(cs.map(c => col('comments').doc(c.id).delete().catch(() => {})));
        await col('posts').doc(id).delete();
      },
      /* 사진 바꾸기: 예전 사진을 지우고 새로 저장합니다 */
      async setPhotos(post, photos) {
        for (let i = 0; i < (post.photoCount || 0); i++) await col('photos').doc(post.id + '_' + i).delete().catch(() => {});
        for (let i = 0; i < photos.length; i++) await col('photos').doc(post.id + '_' + i).set({uid: me.id, postId: post.id, src: photos[i]});
        await col('posts').doc(post.id).update({photoCount: photos.length});
      },
      async getPhotos(post) {
        const out = [];
        for (let i = 0; i < post.photoCount; i++) { const s = await col('photos').doc(post.id + '_' + i).get(); if (s.exists) out.push(s.data().src); }
        return out;
      },
      async listComments(postId) { return (await list(col('comments').where('postId', '==', postId))).sort((a, b) => a.createdAt.localeCompare(b.createdAt)); },
      async addComment(postId, body) {
        await this.refreshMe();
        await col('comments').add({postId, uid: me.id, name: me.name, church: me.church, body, createdAt: nowIso()});
        await col('posts').doc(postId).update({commentCount: FV().increment(1)});
        const p = await this.getPost(postId);
        if (p && p.uid !== me.id) await notify(p.uid, '내 글에 댓글', `${me.name}: ${body.slice(0, 40)}`, 'post/' + postId);
      },
      async updateComment(c, body) { await col('comments').doc(c.id).update({body, updatedAt: nowIso()}); },
      async deleteComment(c) { await col('comments').doc(c.id).delete(); await col('posts').doc(c.postId).update({commentCount: FV().increment(-1)}).catch(() => {}); },

      /* 지난 1년 이후 일정만 */
      async listEvents() { return list(col('events').where('date', '>=', daysAgo(365).slice(0, 10)).orderBy('date')); },
      async addEvent(e) { const x = {...e, attend: {}}; const ref = await col('events').add(x); await notify('*', '새 일정', `${e.date} ${e.title}`, 'calendar'); return {id: ref.id, ...x}; },
      async updateEvent(id, patch) { await col('events').doc(id).update(patch); },
      async deleteEvent(id) { await col('events').doc(id).delete(); },
      async setAttend(id, v) { await col('events').doc(id).update({['attend.' + me.id]: v ? v : FV().delete()}); },

      async listFiles() { return list(col('files').orderBy('createdAt', 'desc')); },
      async listYoutube() { return list(col('youtube')); },
      async addYoutube(y) { await col('youtube').add({...y, createdAt: nowIso()}); },
      async updateYoutube(id, patch) { await col('youtube').doc(id).update(patch); },
      async deleteYoutube(id) { await col('youtube').doc(id).delete(); },
      async addFile(f) { await col('files').add({...f, createdAt: nowIso()}); },
      async updateFile(id, patch) { await col('files').doc(id).update({...patch, updatedAt: nowIso()}); },
      async deleteFile(id) { await col('files').doc(id).delete(); },

      async listNotifications() {
        if (!me) return [];
        const targets = ['*', me.id].concat(me.admin && (me.email || '').toLowerCase() === C.ownerEmail.toLowerCase() ? ['admin'] : []);
        try {
          /* 최근 30일 알림만 읽습니다 (오래된 알림까지 매번 읽으면 무료 사용량을 넘습니다) */
          const rows = await list(col('notifications').where('createdAt', '>=', daysAgo(30)).orderBy('createdAt', 'desc').limit(200));
          return rows.filter(n => targets.includes(n.to)).slice(0, 50).map(n => ({...n, read: (n.readBy || []).includes(me.id)}));
        } catch (e) { console.error(e); return []; }
      },
      async markNotificationsRead() {
        const rows = await this.listNotifications();
        await Promise.all(rows.filter(n => !n.read).map(n => col('notifications').doc(n.id).update({readBy: FV().arrayUnion(me.id)}).catch(() => {})));
      },
      async exportAll(withPhotos) {
        const names = ['members', 'notices', 'posts', 'comments', 'events', 'files', 'youtube'];
        const out = {};
        for (const n of names) out[n] = await list(col(n));
        out.photos = {};
        if (withPhotos) (await list(col('photos'))).forEach(x => { out.photos[x.id] = x.src; });
        return out;
      },
      async readIds() { return ls.get(readKey, []); },
      async markRead(id) { const a = ls.get(readKey, []); if (!a.includes(id)) { a.push(id); ls.set(readKey, a.slice(-500)); } }
    };

    /* ---- 읽기 절약: 같은 목록은 잠깐 동안 다시 읽지 않습니다 ----
       무료 요금제(하루 읽기 5만 건)를 넘지 않도록, 목록은 60초(회원 명부 5분) 동안 휴대폰에 기억해 두고
       무엇이든 저장·수정·삭제하면 바로 지워서 새로 읽습니다. */
    const cache = new Map();
    const TTL = {listMembers: 300000};
    const NO_BUST = new Set(['init', 'currentUser', 'refreshMe', 'readIds', 'markRead', 'getPost', 'getPhotos', 'exportAll',
      'isSignedIn', 'authName', 'authEmail', 'providerId', 'listComments']);
    Object.keys(api).forEach(k => {
      const fn = api[k]; if (typeof fn !== 'function') return;
      if (k.startsWith('list')) {
        api[k] = async function (...a) {
          const key = k + JSON.stringify(a), hit = cache.get(key);
          if (hit && Date.now() - hit.t < (TTL[k] || 60000)) return hit.v;
          const v = fn.apply(this, a); cache.set(key, {t: Date.now(), v});
          try { return await v; } catch (e) { cache.delete(key); throw e; }
        };
      } else if (!NO_BUST.has(k)) {
        api[k] = async function (...a) { try { return await fn.apply(this, a); } finally { cache.clear(); } };
      }
    });
    return api;
  }

  window.createStore = function () {
    const live = C.mode === 'live' && C.firebase.apiKey && window.firebase;
    return live ? FirebaseStore() : DemoStore();
  };
})();
