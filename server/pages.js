const shell = (title, body) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · POKO</title><link rel="icon" href="/favicon.svg">
<style>body{margin:0;background:#FFF8EE;color:#3B2C4A;font:16px/1.75 'IBM Plex Sans KR','Apple SD Gothic Neo',sans-serif}main{max-width:720px;margin:0 auto;padding:40px 22px 80px}
h1{font-size:28px;margin:0 0 8px}h2{font-size:19px;margin:32px 0 6px}a{color:#7E5BD6}table{border-collapse:collapse;width:100%;font-size:14px}th,td{border-bottom:1px solid #E4D9F2;padding:8px;text-align:left;vertical-align:top}th{background:#3B2C4A;color:#fff;font-weight:500}.muted{color:#5B4A6B;font-size:14px}</style></head>
<body><main><p><a href="/">← POKO 처음으로</a></p>${body}</main></body></html>`;

export function privacyPage(email) {
  const contact = email ? `<a href="mailto:${email}">${email}</a>` : '[문의 이메일]';
  return shell('개인정보처리방침', `
<h1>개인정보처리방침</h1>
<p class="muted">시행일: [시행일]</p>
<p>POKO(이하 ‘서비스’)는 회원가입 없이 이용하는 서비스로, 필요한 최소한의 정보만 받습니다.</p>
<h2>1. 받는 정보와 쓰는 곳</h2>
<table><tr><th>정보</th><th>쓰는 곳</th><th>보관</th></tr>
<tr><td>소원 주인의 별명, 소원 내용, 고른 테마</td><td>소원 공간 만들기와 보여주기. 소원 내용은 소원 주인에게만 보여주며 친구 화면·공유 링크·미리보기에는 담지 않습니다.</td><td>소원 공간 삭제 요청 시까지</td></tr>
<tr><td>응원한 친구의 별명</td><td>응원 오브젝트에 이름 표시, 소원 주인의 응원 내역</td><td>소원 공간이 있는 동안</td></tr>
<tr><td>쿠키: 주인 확인용(o_로 시작), 방문자 식별용(vid)</td><td>내 소원 공간 알아보기, 같은 공간 중복 응원 막기. 원문 값은 서버에 저장하지 않고 해시만 저장합니다.</td><td>최대 2년</td></tr>
<tr><td>접속 IP(일시)</td><td>과도한 요청 막기</td><td>메모리에서 1시간 이내 삭제</td></tr></table>
<h2>2. 광고와 쿠키</h2>
<p>서비스는 Google AdSense 광고를 보여줍니다. Google을 포함한 외부 광고 업체는 쿠키를 사용해 이용자의 이 사이트와 다른 사이트 방문 기록을 바탕으로 광고를 보여줄 수 있습니다. 맞춤 광고는 <a href="https://adssettings.google.com" rel="noopener">Google 광고 설정</a>에서 끌 수 있고, Google이 데이터를 쓰는 방식은 <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">이 페이지</a>에서 볼 수 있습니다.</p>
<h2>3. 다른 곳에 주는 정보</h2>
<p>법에 따른 요청이 있는 경우를 빼고는 받은 정보를 다른 곳에 팔거나 넘기지 않습니다.</p>
<h2>4. 삭제 요청</h2>
<p>소원 공간이나 응원 기록을 지우고 싶다면 공간 링크와 함께 ${contact}로 알려주세요.</p>
<h2>5. 문의</h2>
<p>개인정보 보호 책임자: [이름] · ${contact}</p>
<p class="muted">이 문서는 초안입니다. 서비스를 공개하기 전에 실제 운영 방식에 맞게 고치고 검토를 받으세요.</p>`);
}

export function aboutPage(email) {
  const contact = email ? `<a href="mailto:${email}">${email}</a>` : '[문의 이메일]';
  return shell('서비스 소개', `
<h1>POKO 소개</h1>
<p>POKO는 친구들의 응원으로 자라는 나만의 작은 픽셀 공간이에요. 소원을 적고 소원 나무·정원·밤하늘·어항·섬·마을 중 하나를 고르면, 친구가 응원할 때마다 리본·꽃·별·물고기·나무와 동물·작은 집이 하나씩 늘어나요.</p>
<h2>소원은 나만 봐요</h2>
<p>친구들은 어떤 소원인지 모른 채 응원해요. 소원 내용은 소원을 쓴 사람에게만 보여요.</p>
<h2>응원은 별명만으로</h2>
<p>회원가입이나 로그인 없이, 별명만 남기면 응원할 수 있어요. 응원이 50명에 닿으면 소원 공간이 완성돼요.</p>
<h2>문의</h2>
<p>${contact}</p>`);
}
