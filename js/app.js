/* ================= progress ================= */
var LS = "mph_progress_v1";
var P = { ch: {} };
try { var raw = localStorage.getItem(LS); if (raw) { P = JSON.parse(raw) || { ch: {} }; } } catch (e) { P = { ch: {} }; }
if (!P.ch) P.ch = {};
function saveP() { try { localStorage.setItem(LS, JSON.stringify(P)); } catch (e) {} }
function chP(id) { P.ch[id] = P.ch[id] || {}; var c = P.ch[id]; c.decks = c.decks || {}; return c; }
function stepState(id) {
  var c = chP(id), ch = CH[id];
  return {
    summary: !!c.summary,
    decks: ch.decks.every(function (d) { return !!c.decks[d.key]; }),
    book: (c.book || 0) >= bookCount(ch) - 1,
    quiz: bankDone(id)
  };
}
function pct(id) { var s = stepState(id), n = 0; for (var k in s) { if (s[k]) n++; } return Math.round(n / 4 * 100); }


var app = document.getElementById("app");
var viewer = document.getElementById("viewer");

var CH_COLOR = { 1: "#12695c", 2: "#3d5a8a", 3: "#7b4a6a", 4: "#9a5a2e", 5: "#4d6b3f" };
var CH_SOFT = { 1: "#e6f0ed", 2: "#e8edf6", 3: "#f4eaf0", 4: "#f8eee5", 5: "#ecf1e6" };

var ICON = {
  summary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16M4 12h11M4 18h7"/></svg>',
  slides: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M19 18v3H6.5A2.5 2.5 0 0 1 4 18.5"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 1 1 3.4 2.5c-.6.2-.9.7-.9 1.3v.4"/><circle cx="12" cy="17" r=".9" fill="currentColor" stroke="none"/></svg>',
  pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 4l13 8-13 8z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>'
};

function setCh(id) {
  if (id) document.body.setAttribute("data-ch", id); else document.body.removeAttribute("data-ch");
}

/* ================= images ================= */
var IMAGES = [
  { src: "assets/img/fatiha.jpg", w: 630, h: 354, title: "سورة الفاتحة", note: "سبع آيات" },
  { src: "assets/img/dua.jpg", w: 387, h: 516, title: "رب اشرح لي صدري", note: "سورة طه · الآيتان 25 و26" }
];
function homeGallery() {
  return '<section class="sec gal-sec"><div class="sec-head"><h2>آيات وأدعية</h2><span class="hint">اضغط على الصورة تكبر</span></div>' +
    '<div class="gal">' + IMAGES.map(function (im, i) {
      return '<figure class="gcard" data-img="' + i + '" tabindex="0" role="button" aria-label="تكبير صورة ' + im.title + '">' +
        '<img src="' + im.src + '" width="' + im.w + '" height="' + im.h + '" alt="' + im.title + '" loading="lazy">' +
        '<figcaption><b>' + im.title + '</b><span>' + im.note + '</span></figcaption></figure>';
    }).join("") + '</div></section>';
}
function openImage(i) {
  var im = IMAGES[i]; if (!im) return;
  var v = document.getElementById("imgview");
  if (!v) { v = document.createElement("div"); v.id = "imgview"; v.className = "imgview"; document.body.appendChild(v); }
  v.innerHTML = '<div class="iv-box"><button class="iv-close" aria-label="قفل">\u00D7</button>' +
    '<img src="' + im.src + '" alt="' + im.title + '"><div class="iv-cap">' + im.title + '</div></div>';
  v.classList.add("open");
  document.body.style.overflow = "hidden";
  var b = v.querySelector(".iv-close"); if (b) b.focus();
}
function closeImage() {
  var v = document.getElementById("imgview"); if (!v) return;
  v.classList.remove("open"); v.innerHTML = ""; document.body.style.overflow = "";
}

/* ================= home ================= */
function salawatBand() {
  var phrase = 'صلى الله على النبي محمد';
  var one = '';
  for (var i = 0; i < 12; i++) one += '<span class="mq-item">' + phrase + '<i class="mq-sep">\u2022</i></span>';
  return '<div class="mq" role="marquee" aria-label="صلى الله على النبي محمد">' +
    '<div class="mq-track"><span class="mq-grp">' + one + '</span>' +
    '<span class="mq-grp" aria-hidden="true">' + one + '</span></div></div>';
}


function viewHome() {
  setCh(null);
  document.title = SITE.title;
  var slides = CHAPTERS.reduce(function (s, c) { return s + totalSlides(c); }, 0);
  var cards = CHAPTERS.map(function (ch) {
    var p = pct(ch.id), st = stepState(ch.id);
    var done = p === 100 ? "خلصت ✓" : (p > 0 ? p + "% خلصت" : "لسه ما بدأتش");
    return '<div class="chcard" style="--c:' + CH_COLOR[ch.id] + '">' +
      '<div class="cn">' + ch.id + '</div>' +
      '<div class="cinfo"><h3>' + ch.title + '</h3><div class="cmeta">الكتاب ص ' + ch.book.printed + ' · ' + totalSlides(ch) + ' شريحة · ' + bankTotal(ch.id) + ' أسئلة</div></div>' +
      '<div class="cprog"><div class="bar"><i style="width:' + p + '%"></i></div><span>' + done + '</span></div>' +
      '<div class="cgo"><a class="btn btn-sm" href="#/ch/' + ch.id + '">' + ICON.arrow + 'افتح الفصل</a></div>' +
      '</div>';
  }).join("");

  app.innerHTML =
    '<section class="hero"><div class="eyebrow">منصة مذاكرة المادة</div>' +
    '<h1>' + SITE.course + '</h1>' +
    '<p>كل فصل في مكان واحد: ملخص من صفحات الكتاب، البرزنتيشن، صفحات الكتاب بتتقلب، وأسئلة. وكل الملفات على بعد ضغطة.</p>' +
    '<div class="acts"><a class="btn btn-primary btn-lg" href="#/path">' + ICON.play + 'ابدأ المذاكرة</a>' +
    '<a class="btn btn-ghost btn-lg" href="#/files">' + ICON.pdf + 'الملفات</a></div>' +
    '<div class="stats"><span><b>5</b> فصول</span><span><b>' + SITE.bookPages + '</b> صفحة كتاب</span><span><b>' + slides + '</b> شريحة</span><span><b>' + bankAllTotal() + '</b> سؤال</span></div>' +
    '</section>' +
    salawatBand() +
    '<section class="sec"><div class="sec-head"><h2>الفصول</h2><span class="hint">بالترتيب اللي في الكتاب</span></div><div class="cards">' + cards + '</div></section>' +
    sheetsSection() +
    homeGallery();
}

/* ================= infographic sheets ================= */
var SHEET_STYLE = {
  summary: { c: "#3aa189", soft: "#12312c" },
  yara: { c: "#b57a9c", soft: "#2e1f29" }
};
function sheetsSection() {
  var cards = ["summary", "yara"].map(function (k) {
    var S = SHEETS[k], st = SHEET_STYLE[k];
    return '<div class="chcard" style="--c:' + st.c + '">' +
      '<div class="cn">' + ICON.pdf + '</div>' +
      '<div class="cinfo"><h3>' + S.title + '</h3><div class="cmeta">' + S.sub + '</div></div>' +
      '<div class="cgo"><a class="btn btn-sm" href="#/' + k + '">' + ICON.arrow + 'افتح</a></div></div>';
  }).join("");
  return '<section class="sec"><div class="sec-head"><h2>ملخصات ومراجعات</h2><span class="hint">إنفوجرافات — ' + (SHEETS.summary.pages + SHEETS.yara.pages) + ' صفحة</span></div><div class="cards">' + cards + '</div></section>';
}

function viewSheet(which) {
  setCh(null);
  var S = SHEETS[which]; if (!S) { location.hash = "#/"; return; }
  document.title = S.title + " — " + SITE.course;
  var thumbs = "";
  for (var i = 1; i <= S.pages; i++) {
    thumbs += '<figure class="scard" data-sheetopen="' + which + ':' + i + '"><img loading="lazy" src="' + sheetImg(S.key, i) + '" alt="صفحة ' + i + '"><figcaption>صفحة ' + i + '</figcaption></figure>';
  }
  app.innerHTML =
    '<div class="chhero"><div class="crumb"><a href="#/">الفصول</a> / ' + S.title + '</div>' +
    '<h1>' + S.title + '</h1><div class="en" style="text-align:right">Infographic · ' + S.pages + ' pages</div>' +
    '<div class="hrow"><span class="hm">' + S.note + '</span></div>' +
    (S.credit ? '<div class="small" style="margin-top:10px">' + S.credit + '</div>' : '') + '</div>' +
    '<div class="sheetacts">' +
    '<button class="btn btn-primary" data-sheetopen="' + which + ':1">' + ICON.play + 'اقرا الإنفوجراف</button>' +
    '<button class="btn btn-ghost" data-pdfopen="' + S.file + '" data-pdfpages="' + S.pages + '" data-pdfpage="1" data-pdftitle="' + S.title + '">' + ICON.pdf + 'PDF</button>' +
    '<a class="btn btn-ghost" download href="' + pdfPath(S.file) + '">' + ICON.pdf + 'تحميل الملف</a>' +
    '</div>' +
    '<div class="sgrid">' + thumbs + '</div>' +
    '<div class="note">في العارض: زرار <b>+ تكبير</b> و<b>− تصغير</b> و<b>ملاءمة</b>، والتكبير بصباعين على الموبايل، وتحريك الصفحة بالسحب وهي مكبّرة، ورقم الصفحة في الشريط اللي تحت.</div>';
}

/* ================= files ================= */
function fileRow(icon, title, sub, actions) {
  return '<div class="frow"><div class="ficon">' + icon + '</div><div class="finfo"><b>' + title + '</b><span>' + sub + '</span></div><div class="facts">' + actions + '</div></div>';
}
function viewFiles() {
  setCh(null);
  document.title = "الملفات — " + SITE.course;
  var bookRow = fileRow(ICON.book, "الكتاب — " + SITE.course, "Book- تصميم وتطوير تطبيقات الهواتف المحمولة.pdf · " + SITE.bookPages + " صفحة",
    '<a class="btn btn-ghost btn-sm" href="#/book">' + ICON.play + 'تقليب</a>' +
    '<button class="btn btn-primary btn-sm" data-pdfopen="book" data-pdfpages="' + BOOK_PDF.pages + '" data-pdfpage="13" data-pdftitle="الكتاب — PDF">' + ICON.pdf + 'PDF</button>');

  var memoRow = fileRow(ICON.pdf, MEMO.title, MEMO.src + " · " + MEMO.pages + " صفحة — تطبيقات الهواتف، UX/UI، Figma، Dart، Flutter",
    '<button class="btn btn-primary btn-sm" data-memoopen="0">' + ICON.play + 'اقرا</button>' +
    '<button class="btn btn-ghost btn-sm" data-pdfopen="' + MEMO.file + '" data-pdfpages="' + MEMO.pages + '" data-pdfpage="1" data-pdftitle="' + MEMO.title + '">' + ICON.pdf + 'PDF</button>');

  var sheetRows = ["summary", "yara"].map(function (k) {
    var S = SHEETS[k];
    return fileRow(ICON.pdf, S.title, S.src + " · " + S.pages + " صفحة",
      '<a class="btn btn-primary btn-sm" href="#/' + k + '">' + ICON.play + 'افتح</a>' +
      '<button class="btn btn-ghost btn-sm" data-pdfopen="' + S.file + '" data-pdfpages="' + S.pages + '" data-pdfpage="1" data-pdftitle="' + S.title + '">' + ICON.pdf + 'PDF</button>');
  }).join("");

  var groups = CHAPTERS.map(function (ch) {
    var rows = ch.decks.map(function (d) {
      var dp = DECK_PDF[d.key] || { file: "", pages: 1, start: 1 };
      return fileRow(ICON.slides, d.title, d.src + " · " + d.count + " شريحة",
        '<a class="btn btn-ghost btn-sm" href="#/ch/' + ch.id + '/deck/' + d.key + '">' + ICON.play + 'شاهد</a>' +
        '<button class="btn btn-ghost btn-sm" data-pdfopen="' + dp.file + '" data-pdfpages="' + dp.pages + '" data-pdfpage="' + (dp.start || 1) + '" data-pdftitle="' + d.title.replace(/"/g, "&quot;") + '">' + ICON.pdf + 'PDF</button>');
    }).join("");
    rows += fileRow(ICON.book, "صفحات الكتاب — الفصل " + ch.id, "ص " + ch.book.printed + " · " + bookCount(ch) + " صفحة",
      '<a class="btn btn-ghost btn-sm" href="#/ch/' + ch.id + '/book">' + ICON.play + 'تقليب</a>' +
      '<button class="btn btn-ghost btn-sm" data-pdfopen="book" data-pdfpages="' + BOOK_PDF.pages + '" data-pdfpage="' + ch.book.from + '" data-pdftitle="الكتاب — الفصل ' + ch.id + '">' + ICON.pdf + 'PDF</button>');
    return '<div class="filegroup" style="--c:' + CH_COLOR[ch.id] + ';--acc:' + CH_COLOR[ch.id] + ';--acc-soft:' + CH_SOFT[ch.id] + '"><div class="ghead"><span class="dot"></span><h3>الفصل ' + ch.id + ' — ' + ch.title + '</h3><span class="gsub">' + ch.decks.length + ' ملف</span></div>' + rows + '</div>';
  }).join("");

  var extras = EXTRAS.map(function (x) {
    return fileRow(ICON.pdf, x.title, x.note, '<button class="btn btn-ghost btn-sm" data-pdfopen="' + x.file + '" data-pdfpages="' + x.pages + '" data-pdfpage="1" data-pdftitle="' + x.title + '">' + ICON.play + 'افتح</button>');
  }).join("") + fileRow(ICON.pdf, PROJECT.title, "ورقة متطلبات المشروع من المحاضرة", '<button class="btn btn-ghost btn-sm" data-pdfopen="project" data-pdfpages="1" data-pdfpage="1" data-pdftitle="' + PROJECT.title + '">' + ICON.play + 'افتح</button>');

  app.innerHTML =
    '<div class="chhero"><div class="crumb"><a href="#/">الفصول</a> / الملفات</div><h1>كل ملفات المادة</h1><div class="en" style="text-align:right">Book · Decks · Appendices</div></div>' +
    '<div class="filegroup"><div class="ghead"><span class="dot" style="background:var(--acc)"></span><h3>ملخصات ومراجعات</h3></div>' + sheetRows + '</div>' +
    '<div class="filegroup"><div class="ghead"><span class="dot" style="background:var(--acc)"></span><h3>المذكرة الدراسية</h3></div>' + memoRow + '</div>' +
    '<div class="filegroup"><div class="ghead"><span class="dot" style="background:var(--acc)"></span><h3>الكتاب</h3></div>' + bookRow + '</div>' +
    groups +
    '<div class="filegroup"><div class="ghead"><span class="dot" style="background:var(--acc)"></span><h3>ملاحق ومراجع</h3></div>' + extras + '</div>';
}

/* ================= study path ================= */
function viewPath() {
  setCh(null);
  document.title = "خطة المذاكرة — " + SITE.course;
  var names = ["الملخص", "البرزنتيشن", "صفحات الكتاب", "الأسئلة"];
  var keys = ["summary", "decks", "book", "quiz"];
  app.innerHTML =
    '<div class="chhero"><div class="crumb"><a href="#/">الفصول</a> / خطة المذاكرة</div><h1>خطة المذاكرة</h1>' +
    '<div class="hrow"><div class="hm">امشي على الفصول بالترتيب. جوه كل فصل: الملخص ← البرزنتيشن ← صفحات الكتاب ← الأسئلة. علامة ✓ بتفضل محفوظة.</div></div></div>' +
    CHAPTERS.map(function (ch) {
      var st = stepState(ch.id);
      return '<div class="pathch" style="--c:' + CH_COLOR[ch.id] + '"><div class="ph"><h3>' + ch.id + '. ' + ch.title + '</h3><span class="pct">' + pct(ch.id) + '%</span><a class="btn btn-ghost btn-sm" href="#/ch/' + ch.id + '">افتح</a></div>' +
        '<div class="psteps">' + keys.map(function (k, i) { return '<div class="pstep ' + (st[k] ? "on" : "") + '">' + (st[k] ? "✓ " : "") + names[i] + '</div>'; }).join("") + '</div></div>';
    }).join("");
}

/* ================= chapter ================= */
function viewChapter(id) {
  var ch = CH[id]; if (!ch) { location.hash = "#/"; return; }
  setCh(id);
  document.title = ch.title;
  var st = stepState(id), p = pct(id);
  var c = CH_COLOR[id];

  var decksHTML = ch.decks.map(function (d) {
    var dp = DECK_PDF[d.key] || { file: "", pages: 1, start: 1 };
    return '<div class="deckrow"><img class="thumb" loading="lazy" src="' + deckImg(d.key, 1) + '" alt="">' +
      '<div class="dinfo"><b>' + d.title + ' ' + (chP(id).decks[d.key] ? '<span class="pref">تم ✓</span>' : '') + '</b><span>' + d.count + ' شريحة · ' + d.src + '</span></div>' +
      '<div class="dacts"><a class="btn btn-primary btn-sm" href="#/ch/' + id + '/deck/' + d.key + '">' + ICON.play + 'شاهد</a>' +
      '<button class="btn btn-ghost btn-sm" data-pdfopen="' + dp.file + '" data-pdfpages="' + dp.pages + '" data-pdfpage="' + (dp.start || 1) + '" data-pdftitle="' + d.title.replace(/"/g, "&quot;") + '">' + ICON.pdf + 'PDF</button></div></div>';
  }).join("");

  var big = function (key, label, target, icon, done, sub) {
    return '<button class="bigstep ' + (done ? "done" : "") + '" data-scroll="' + target + '">' + icon + label + '<span class="st">' + (done ? "تم ✓" : sub) + '</span></button>';
  };

  app.innerHTML =
    '<div class="chhero"><div class="crumb"><a href="#/">الفصول</a> / الفصل ' + ch.id + '</div>' +
    '<h1>' + ch.title + '</h1><div class="en">' + ch.titleEn + '</div>' +
    '<div class="hrow"><span class="hm">الكتاب ص ' + ch.book.printed + ' · ' + totalSlides(ch) + ' شريحة · ' + bankTotal(ch.id) + ' أسئلة</span>' +
    '<div class="hbar"><i style="width:' + p + '%"></i></div><span class="hpct">' + p + '%</span></div></div>' +

    '<div class="bigsteps">' +
      big("summary", "الملخص", "sum", ICON.summary, st.summary, "3 دقايق") +
      big("decks", "البرزنتيشن", "deck", ICON.slides, st.decks, totalSlides(ch) + " شريحة") +
      big("book", "صفحات الكتاب", "book", ICON.book, st.book, bookCount(ch) + " صفحة") +
      big("quiz", "الأسئلة", "quiz", ICON.quiz, st.quiz, bankTotal(ch.id) + " سؤال") +
    '</div>' +

    '<section class="panel" id="sum"><h2><span class="badge">1</span> الملخص</h2>' +
    '<div class="sub">ملخص الفصل كامل: العناوين والنقط الفرعية زي ما هي.</div>' +
    renderSummary(id) +
    (ch.note ? '<div class="note"><strong>ملاحظة على التنظيم:</strong> ' + ch.note + '</div>' : '') +
    '<div style="margin-top:16px"><button class="btn ' + (st.summary ? "btn-ghost" : "btn-primary") + '" data-done="summary" data-ch="' + id + '">' + (st.summary ? "✓ اتقرا" : "خلصت الملخص") + '</button></div>' +
    (MEMO.units[id] ? '<div class="memocard"><div class="mico">' + ICON.pdf + '</div>' +
      '<div class="minfo"><b>المذكرة الدراسية — ' + MEMO.units[id].label + '</b>' +
      '<span>مذكرة تانية للمادة كلها في ملف واحد (' + MEMO.pages + ' صفحة). بتفتح على ' + MEMO.units[id].span + ' بتاعة الفصل ده جوه المنصة.</span></div>' +
      '<div class="macts"><button class="btn btn-primary btn-sm" data-memoopen="' + id + '">' + ICON.play + 'افتح المذكرة</button>' +
      '<button class="btn btn-ghost btn-sm" data-pdfopen="' + MEMO.file + '" data-pdfpages="' + MEMO.pages + '" data-pdfpage="' + MEMO.units[id].page + '" data-pdftitle="المذكرة الدراسية — الفصل ' + id + '">' + ICON.pdf + 'PDF</button></div></div>' : '') +
    '</section>' +

    '<section class="panel" id="deck"><h2><span class="badge">2</span> البرزنتيشن</h2>' +
    '<div class="sub">' + ch.decks.length + ' ملف — ' + totalSlides(ch) + ' شريحة.</div>' + decksHTML + '</section>' +

    '<section class="panel" id="book"><h2><span class="badge">3</span> صفحات الكتاب</h2>' +
    '<div class="sub">' + bookCount(ch) + ' صفحة (الكتاب ص ' + ch.book.printed + ') — تقليب بحركة الصفحة، أو PDF للبحث.</div>' +
    '<div class="deckrow"><img class="thumb" loading="lazy" src="' + bookImg(ch.book.from) + '" alt="" style="width:62px;height:82px;object-fit:cover">' +
    '<div class="dinfo"><b>الكتاب — الفصل ' + ch.id + '</b><span>' + (chP(id).book > 0 ? 'وصلت للصفحة ' + (chP(id).book + 1) + ' من ' + bookCount(ch) : 'لسه ما فتحتش صفحات الفصل') + '</span></div>' +
    '<div class="dacts"><a class="btn btn-primary btn-sm" href="#/ch/' + id + '/book">' + ICON.play + 'قلّب الصفحات</a>' +
    '<button class="btn btn-ghost btn-sm" data-pdfopen="book" data-pdfpages="' + BOOK_PDF.pages + '" data-pdfpage="' + ch.book.from + '" data-pdftitle="الكتاب — الفصل ' + ch.id + '">' + ICON.pdf + 'PDF</button></div></div>' +
    '<div class="note">وضع PDF للبحث وتحديد النص والتكبير — والتقليب بحركة الصفحة في وضع الصور.</div></section>' +

    chapterExtras(id) +

    '<section class="panel" id="quiz"><h2><span class="badge">4</span> أسئلة الفصل</h2>' +
    '<div class="sub">' + bankData(id, "tf").length + ' صح/خطأ + ' + bankData(id, "mcq").length + ' اختيار من متعدد. إجابتك بتتصحح فورًا.</div>' +
    bankRows(id) + '</section>';
}

function chapterExtras(id) {
  var want = (id === 1 || id === 2) ? ["essay"] : (id === 4 ? ["coding"] : []);
  var items = EXTRAS.filter(function (x) { return want.indexOf(x.file) > -1; });
  if (!items.length) return "";
  return '<section class="panel"><h2><span class="badge">+</span> ملحق الفصل</h2><div class="sub">ورقة إضافية من المحاضرة.</div>' +
    items.map(function (x) {
      return '<div class="deckrow"><div class="dinfo"><b>' + x.title + '</b><span>' + x.note + '</span></div>' +
        '<div class="dacts"><button class="btn btn-ghost btn-sm" data-pdfopen="' + x.file + '" data-pdfpages="' + x.pages + '" data-pdfpage="1" data-pdftitle="' + x.title + '">' + ICON.pdf + 'افتح</button></div></div>';
    }).join("") + '</section>';
}

/* ================= question bank ================= */
var BA = {};
function bankOf(id) { BA[id] = BA[id] || { tf: {}, mcq: {} }; return BA[id]; }
function bankData(id, k) { return (window.BANK && BANK[id] && BANK[id][k]) || []; }
function bankTotal(id) { return bankData(id, "tf").length + bankData(id, "mcq").length; }
function bankAllTotal() { var n = 0; for (var i = 1; i <= 5; i++) n += bankTotal(i); return n; }
function correctOf(q) { return (q.a === true) ? 1 : (q.a === false) ? 0 : q.a; }
function essayCount(id) {
  var n = (window.ESSAY || []).filter(function (x) { return x.ch === id; }).length;
  if (id === 4 && window.CODING) n += CODING.length;
  return n;
}
function bankScoreOf(id, k) {
  var a = bankOf(id)[k], d = bankData(id, k), r = 0;
  d.forEach(function (q, i) { if (a[i] !== undefined && a[i] === correctOf(q)) r++; });
  return r;
}
function bankBest(id, k) { var c = chP(id); c.bank = c.bank || {}; return c.bank[k] || 0; }
function bankSave(id, k) {
  var s = bankScoreOf(id, k), c = chP(id); c.bank = c.bank || {};
  if (s > (c.bank[k] || 0)) { c.bank[k] = s; saveP(); }
}
function bankDone(id) {
  var t = bankData(id, "tf").length, m = bankData(id, "mcq").length;
  return bankBest(id, "tf") >= Math.ceil(t * 0.8) && bankBest(id, "mcq") >= Math.ceil(m * 0.8);
}

function bankRows(id) {
  var tf = bankData(id, "tf").length, mcq = bankData(id, "mcq").length, es = essayCount(id);
  function row(href, label, sub, best, icon) {
    return '<a class="qrow" href="' + href + '"><span class="qic">' + icon + '</span>' +
      '<div class="qinfo"><b>' + label + '</b><span>' + sub + '</span></div>' +
      '<span class="qsc2">' + best + '</span><span class="qgo">←</span></a>';
  }
  return row("#/ch/" + id + "/quiz/tf", "صح / خطأ", tf + " عبارة من صفحات الفصل", bankBest(id, "tf") ? bankBest(id, "tf") + " / " + tf : "لسه ما بدأتش", "✓✗") +
    row("#/ch/" + id + "/quiz/mcq", "اختيار من متعدد", mcq + " سؤال بأربع اختيارات", bankBest(id, "mcq") ? bankBest(id, "mcq") + " / " + mcq : "لسه ما بدأتش", "أبج") +
    row("#/ch/" + id + "/quiz/essay", "أسئلة مقالية", es ? es + " سؤال من ملف المادة" : "مفيش أسئلة مقالية للفصل ده في الملف اللي بعتّه", "—", "✎");
}

var BT = { id: null, tab: "tf", wrongOnly: false };

function viewBank(id, tab) {
  var ch = CH[id]; if (!ch) { location.hash = "#/"; return; }
  setCh(id); BT.id = id; BT.tab = tab || "tf"; BT.wrongOnly = false;
  document.title = "أسئلة الفصل " + id + " — " + ch.title;
  var tabs = [["tf", "صح / خطأ", bankData(id, "tf").length], ["mcq", "اختيار من متعدد", bankData(id, "mcq").length], ["essay", "مقالي", essayCount(id)]];
  app.innerHTML =
    '<div class="chhero"><div class="crumb"><a href="#/">الفصول</a> / <a href="#/ch/' + id + '">الفصل ' + id + '</a> / الأسئلة</div>' +
    '<h1>أسئلة الفصل ' + id + '</h1><div class="en">' + ch.title + '</div>' +
    '<div class="hrow"><span class="hm">' + bankTotal(id) + ' سؤال اختيار وصح/خطأ · ' + essayCount(id) + ' مقالي · الكتاب ص ' + ch.book.printed + '</span></div></div>' +
    '<div class="qtabs">' + tabs.map(function (t) {
      return '<button class="qtab ' + (BT.tab === t[0] ? "on" : "") + '" data-btab="' + t[0] + '">' + t[1] + '<i>' + t[2] + '</i></button>';
    }).join("") + '</div>' +
    '<div id="qpanel"></div>' +
    '<div id="bookqpanel">' + bookQPanel(id) + '</div>';
  renderQPanel();
  window.scrollTo(0, 0);
}

function renderQPanel() {
  var p = document.getElementById("qpanel"); if (!p) return;
  var id = BT.id, tab = BT.tab;
  if (tab === "essay") { p.innerHTML = essayPanel(id); return; }
  var d = bankData(id, tab), a = bankOf(id)[tab], right = 0, wrong = 0;
  d.forEach(function (q, i) {
    var v = a[i]; if (v === undefined) return;
    if (v === correctOf(q)) right++; else wrong++;
  });
  var left = d.length - right - wrong;
  var h = '<div class="qscore"><div class="qsc-n"><b id="q-right">' + right + '</b> صح</div>' +
    '<div class="qsc-n bad"><b id="q-wrong">' + wrong + '</b> غلط</div>' +
    '<div class="qsc-n"><b id="q-left">' + left + '</b> فاضل</div>' +
    '<div class="qbar2"><i id="q-bar" style="width:' + Math.round((right + wrong) / d.length * 100) + '%"></i></div>' +
    '<div class="qsc-acts"><button class="btn btn-ghost btn-sm" id="q-wrongbtn" data-bwrong="1" ' + (wrong > 0 ? '' : 'style="display:none"') + '>' +
    (BT.wrongOnly ? "اعرض الكل" : "راجع اللي غلطت فيه") + '</button>' +
    '<button class="btn btn-ghost btn-sm" data-breset="1">أعد من الأول</button></div></div>';

  h += d.map(function (q, i) {
    var v = a[i], answered = (v !== undefined), corr = correctOf(q);
    if (BT.wrongOnly && !(answered && v !== corr)) return "";
    var opts = (tab === "tf") ? [["صح", 1], ["خطأ", 0]] : q.o.map(function (o, j) { return [o, j]; });
    var optsHTML = opts.map(function (o) {
      var cls = "qopt";
      if (answered) { if (o[1] === corr) cls += " ok"; else if (o[1] === v) cls += " bad"; }
      return '<button class="' + cls + '" data-bans="' + o[1] + '" data-bqi="' + i + '" ' + (answered ? "disabled" : "") + '>' + o[0] + '</button>';
    }).join("");
    var corrText = (tab === "tf") ? (corr === 1 ? "صح" : "خطأ") : q.o[corr];
    return '<div class="qcard"><div class="qhead"><span class="qnum">' + (i + 1) + '</span>' + (q.p ? '<span class="qref">' + q.p + '</span>' : '') + '</div>' +
      '<div class="qtext">' + (tab === "tf" ? q.s : q.q) + '</div>' +
      '<div class="qopts ' + (tab === "tf" ? "two" : "four") + '">' + optsHTML + '</div>' +
      (answered ? '<div class="qexp ' + (v === corr ? "good" : "bad") + '"><b>' + (v === corr ? "صح. " : "الإجابة الصح: " + corrText + ". ") + '</b>' + (q.w || "") + '</div>' : '') +
      '</div>';
  }).join("");
  p.innerHTML = h;
}

function updateScoreBar() {
  var d = bankData(BT.id, BT.tab), a = bankOf(BT.id)[BT.tab], right = 0, wrong = 0;
  d.forEach(function (q, i) { var v = a[i]; if (v === undefined) return; if (v === correctOf(q)) right++; else wrong++; });
  var el;
  el = document.getElementById("q-right"); if (el) el.textContent = right;
  el = document.getElementById("q-wrong"); if (el) el.textContent = wrong;
  el = document.getElementById("q-left"); if (el) el.textContent = d.length - right - wrong;
  el = document.getElementById("q-bar"); if (el) el.style.width = Math.round((right + wrong) / d.length * 100) + "%";
  el = document.getElementById("q-wrongbtn");
  if (el) {
    el.style.display = wrong > 0 ? "" : "none";
    if (!BT.wrongOnly) el.textContent = "راجع اللي غلطت فيه";
  }
}

function essayPanel(id) {
  var es = (window.ESSAY || []).filter(function (x) { return x.ch === id; });
  var cod = (id === 4 && window.CODING) ? window.CODING : [];
  var h = "";
  if (es.length) {
    h += '<div class="sub">الأسئلة دي منقولة بنصها من ملف <b>مقالي.pdf</b> اللي بعتّه، والإجابات النموذجية من نفس الملف.</div>';
    h += es.map(function (x, i) {
      return '<div class="qcard"><div class="qhead"><span class="qnum">' + (i + 1) + '</span><span class="qref">مقالي.pdf</span></div>' +
        '<div class="qtext">' + x.q + '</div>' +
        '<details class="ans"><summary>شوف الإجابة النموذجية</summary><ul>' + x.a.map(function (l) { return '<li>' + l + '</li>'; }).join("") + '</ul></details></div>';
    }).join("");
  }
  if (cod.length) {
    h += '<div class="sub" style="margin-top:20px">تمارين برمجة من ملف <b>Coding.pdf</b> — الحل بتاع كل تمرين موجود في الملف نفسه تحت التمرين. دوس «شوف الإجابة» تشوفه.</div>';
    h += cod.map(function (x, i) {
      return '<div class="qcard"><div class="qhead"><span class="qnum">' + (i + 1) + '</span><span class="qref">Coding.pdf · ص ' + x.page + '</span></div>' +
        '<div class="qtext">' + x.q + '</div>' +
        (x.steps.length ? '<ul class="steps">' + x.steps.map(function (l) { return '<li>' + l + '</li>'; }).join("") + '</ul>' : '') +
        (x.code ? '<details class="ans"><summary>شوف الإجابة</summary>' +
          '<div class="small" style="margin-top:8px">الحل زي ما هو في ملف Coding.pdf — صفحة ' + x.page + '</div>' +
          '<pre class="code"><code>' + x.code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") + '</code></pre></details>' : '') +
        '</div>';
    }).join("");
  }
  if (!es.length && !cod.length) {
    h += '<div class="qcard"><div class="qtext">مفيش أسئلة مقالية للفصل ده في الملف اللي بعتّه</div>' +
      '<div class="small">ملف <b>مقالي.pdf</b> فيه خمسة أسئلة: تلاتة على الفصل الأول، وواحد على الفصل التاني، وواحد على التصميم المتجاوب اللي في الفصل الخامس. مفيش فيه أسئلة مقالية على الفصل ' + (id === 3 ? "التالت" : "الرابع") + '، ومش هألف أسئلة من عندي.</div></div>';
  }
  return h;
}

/* ================= book's own end-of-chapter questions ================= */
function bookQPanel(id) {
  var b = (window.BOOKQ || {})[id];
  if (!b) return "";
  var A = b.ans || {};
  var esc = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  var h = '<div class="bookq">' +
    '<div class="bqh"><h3>أسئلة الكتاب</h3><span class="tag">' + b.items.length + ' أسئلة</span></div>' +
    '<div class="bqsub">' + b.heading + ' — منقولة بنصها من الكتاب، ص ' + b.page.replace(/^ص /, "") +
    '. دي أسئلة الكتاب نفسه، مش جزء من الـ250 سؤال اللي فوق، وأرقامها زي ما هي في الكتاب.</div>' +
    '<div class="note" style="margin-bottom:16px">الكتاب مش بينشر إجابات للأسئلة دي. الإجابات اللي تحت نموذجية، مكتوبة من نص الكتاب نفسه ومحال عليها بالصفحة.</div>';
  if (b.extra) h += '<div class="extra">' + b.extra + '</div>';
  h += b.items.map(function (q, i) {
    var pg = (b.pages && b.pages[i + 1]) ? 'الكتاب ص ' + b.pages[i + 1] : 'الكتاب ص ' + b.page.replace(/^ص /, "");
    var a = A[i + 1];
    var ans = "";
    if (a) {
      ans = '<details class="ans"><summary>شوف الإجابة</summary>' +
        (a.t.length > 1 ? '<ul>' + a.t.map(function (l) { return '<li>' + l + '</li>'; }).join("") + '</ul>'
                        : '<div class="ansp">' + a.t[0] + '</div>') +
        (a.code ? '<pre class="code"><code>' + esc(a.code) + '</code></pre>' : '') +
        '<div class="anssrc">مصدر الإجابة: الكتاب ص ' + a.p + '</div></details>';
    }
    return '<div class="qcard"><div class="qhead"><span class="qnum">' + (i + 1) + '</span><span class="qref">' + pg + '</span></div>' +
      '<div class="qtext">' + q + '</div>' + ans + '</div>';
  }).join("");
  return h + '</div>';
}

/* ================= bank events ================= */
document.addEventListener("click", function (e) {
  var t = e.target.closest ? e.target.closest("[data-bans],[data-breset],[data-bwrong],[data-btab]") : null;
  if (!t) return;
  if (t.hasAttribute("data-btab")) { viewBank(BT.id, t.getAttribute("data-btab")); return; }
  if (t.hasAttribute("data-breset")) {
    bankOf(BT.id)[BT.tab] = {}; BT.wrongOnly = false; renderQPanel(); return;
  }
  if (t.hasAttribute("data-bwrong")) { BT.wrongOnly = !BT.wrongOnly; renderQPanel(); return; }
  if (t.hasAttribute("data-bans")) {
    var i = parseInt(t.getAttribute("data-bqi"), 10), v = parseInt(t.getAttribute("data-bans"), 10);
    var tab = BT.tab, a = bankOf(BT.id)[tab];
    if (a[i] !== undefined) return;
    a[i] = v; bankSave(BT.id, tab);
    var q = bankData(BT.id, tab)[i], corr = correctOf(q);
    var card = t.closest(".qcard");
    if (card) {
      var btns = card.querySelectorAll(".qopt");
      for (var b = 0; b < btns.length; b++) {
        btns[b].disabled = true;
        var bv = parseInt(btns[b].getAttribute("data-bans"), 10);
        if (bv === corr) btns[b].className = "qopt ok";
        else if (bv === v) btns[b].className = "qopt bad";
      }
      var corrText = (tab === "tf") ? (corr === 1 ? "صح" : "خطأ") : q.o[corr];
      var exp = document.createElement("div");
      exp.className = "qexp " + (v === corr ? "good" : "bad");
      exp.innerHTML = "<b>" + (v === corr ? "صح. " : "الإجابة الصح: " + corrText + ". ") + "</b>" + (q.w || "");
      card.appendChild(exp);
    }
    updateScoreBar();
    return;
  }
});

/* ================= chapter summaries (his own wording) ================= */
function sumLead(x) {
  var i = x.indexOf(":");
  if (i >= 3 && i <= 45) return "<b>" + x.slice(0, i + 1) + "</b>" + x.slice(i + 1);
  return x;
}
function renderSummary(id) {
  var S = (window.SUMMARIES || {})[id];
  if (!S) {
    var c = CH[id];
    return '<div class="reading"><p>' + c.summary.intro + '</p></div><ul class="points">' +
      c.summary.points.map(function (x) { return '<li>' + x.t + '</li>'; }).join("") + '</ul>';
  }
  var h = "", open = false;
  var HSTYLE = "display:flex;gap:10px;align-items:baseline;margin:28px 0 10px;font-size:19px;line-height:1.6;color:var(--acc)";
  var NSTYLE = "flex:0 0 auto;width:27px;height:27px;border-radius:50%;background:var(--acc-soft);color:var(--acc);display:inline-flex;align-items:center;justify-content:center;font-size:14px;font-weight:700";
  var SUBS = "margin:8px 0 0;padding-inline-start:26px;list-style:circle;font-size:16px;line-height:1.8";
  S.blocks.forEach(function (b) {
    if (b.t === "h") {
      if (open) { h += "</ul>"; open = false; }
      h += '<h3 style="' + HSTYLE + '"><span style="' + NSTYLE + '">' + b.n + '</span><span>' + b.x + '</span></h3>';
    } else if (b.t === "p") {
      if (open) { h += "</ul>"; open = false; }
      h += '<p>' + b.x + '</p>';
    } else {
      if (!open) { h += '<ul class="points">'; open = true; }
      h += '<li>' + (b.n ? "<b>" + b.n + ".</b> " : "") + sumLead(b.x);
      if (b.subs && b.subs.length) {
        h += '<ul style="' + SUBS + '">' + b.subs.map(function (sub) {
          return '<li style="margin-bottom:6px">' + (sub.n ? "<b>" + sub.n + ".</b> " : "") + sumLead(sub.x) + '</li>';
        }).join("") + '</ul>';
      }
      h += '</li>';
    }
  });
  if (open) h += "</ul>";
  return '<div style="max-width:820px">' + h + '</div>';
}


/* ================= Dr Sahar true/false (same quiz component as the banks) ================= */
var DSKEY = "mph_drsahar_v3";
var DS = { ans: {}, wrongOnly: false };
try {
  var dsRaw = localStorage.getItem(DSKEY);
  if (dsRaw) { var dsObj = JSON.parse(dsRaw); if (dsObj && dsObj.ans) DS.ans = dsObj.ans; }
} catch (e) { DS.ans = {}; }
function dsSave() { try { localStorage.setItem(DSKEY, JSON.stringify({ ans: DS.ans })); } catch (e) {} }
function dsAnswered(n) { var v = DS.ans[n]; return v === 0 || v === 1 || v === "0" || v === "1"; }
function dsRevealed(n) { return DS.ans[n] === "r"; }
function dsScore() {
  var items = (window.DRSAHAR ? window.DRSAHAR.items : []), right = 0, wrong = 0;
  items.forEach(function (it) {
    if (!dsAnswered(it.n)) return;
    if ((DS.ans[it.n] === 1 || DS.ans[it.n] === "1") === !!it.a) right++; else wrong++;
  });
  return { total: items.length, right: right, wrong: wrong, left: items.length - right - wrong };
}
function dsCard(it) {
  var answered = dsAnswered(it.n), revealed = dsRevealed(it.n);
  var chosen = answered ? (DS.ans[it.n] === 1 || DS.ans[it.n] === "1") : null;
  var corr = !!it.a, corrIdx = corr ? 1 : 0, corrText = corr ? "صح" : "غلط";
  if (DS.wrongOnly && !(answered && chosen !== corr)) return "";
  var opts = [["صح", 1], ["غلط", 0]].map(function (o) {
    var cls = "qopt";
    if (answered) { if (o[1] === corrIdx) cls += " ok"; else if (o[1] === (chosen ? 1 : 0)) cls += " bad"; }
    else if (revealed && o[1] === corrIdx) cls += " ok";
    return '<button class="' + cls + '" data-ds-opt="' + it.n + '" data-ds-v="' + o[1] + '" ' + ((answered || revealed) ? "disabled" : "") + '>' + o[0] + '</button>';
  }).join("");
  var h = '<div class="qcard" id="ds-' + it.n + '">' +
    '<div class="qhead"><span class="qnum">' + it.n + '</span></div>' +
    '<div class="qtext">' + it.q + '</div>' +
    '<div class="qopts two">' + opts + '</div>';
  if (answered) {
    h += '<div class="qexp ' + (chosen === corr ? "good" : "bad") + '"><b>' + (chosen === corr ? "صح. " : "الإجابة الصح: " + corrText + ". ") + '</b>' + it.why + '</div>';
    if (it.note) h += '<div class="small" style="margin-top:8px">' + it.note + '</div>';
    h += '<div class="qacts"><button class="btn btn-ghost btn-sm" data-ds-reset="' + it.n + '">إعادة</button></div>';
  } else if (revealed) {
    h += '<div class="qexp good"><b>الإجابة الصح: ' + corrText + '. </b>' + it.why + '</div>';
    if (it.note) h += '<div class="small" style="margin-top:8px">' + it.note + '</div>';
    h += '<div class="qacts"><button class="btn btn-ghost btn-sm" data-ds-reset="' + it.n + '">إعادة</button></div>';
  } else {
    h += '<div class="qacts"><button class="btn btn-ghost btn-sm" data-ds-reveal="' + it.n + '">شوف الإجابة</button></div>';
  }
  return h + '</div>';
}
function dsHeader() {
  var st = dsScore();
  return '<div class="qscore"><div class="qsc-n"><b id="q-right">' + st.right + '</b> صح</div>' +
    '<div class="qsc-n bad"><b id="q-wrong">' + st.wrong + '</b> غلط</div>' +
    '<div class="qsc-n"><b id="q-left">' + st.left + '</b> فاضل</div>' +
    '<div class="qbar2"><i id="q-bar" style="width:' + Math.round((st.right + st.wrong) / st.total * 100) + '%"></i></div>' +
    '<div class="qsc-acts"><button class="btn btn-ghost btn-sm" data-ds-wrong="1" ' + (st.wrong > 0 ? '' : 'style="display:none"') + '>' +
    (DS.wrongOnly ? "اعرض الكل" : "راجع اللي غلطت فيه") + '</button>' +
    '<button class="btn btn-ghost btn-sm" data-ds-resetall="1">أعد من الأول</button></div></div>';
}
function dsRefresh() {
  var head = document.getElementById("dshead"); if (head) head.innerHTML = dsHeader();
  var list = document.getElementById("dslist");
  if (list) {
    var html = window.DRSAHAR.items.map(dsCard).join("");
    if (!html) html = '<div class="qcard"><div class="qtext">مفيش أسئلة غلط — كله صح.</div></div>';
    list.innerHTML = html;
  }
}
function viewDrSahar() {
  setCh(null);
  var D = window.DRSAHAR;
  document.title = D.title + " — " + SITE.course;
  app.innerHTML =
    '<div class="chhero"><div class="crumb"><a href="#/">الفصول</a> / أسئلة الدكتورة سحر</div>' +
    '<h1>' + D.title + '</h1><div class="en" style="text-align:right">True / False — with the reason</div>' +
    '<div class="hrow"><span class="hm">' + D.items.length + ' عبارة · اختار صح أو غلط، والإجابة والسبب يظهروا بعد الاختيار</span></div></div>' +
    '<div id="dshead">' + dsHeader() + '</div>' +
    '<div id="dslist">' + D.items.map(dsCard).join("") + '</div>';
  window.scrollTo(0, 0);
}
document.addEventListener("click", function (e) {
  var t = e.target.closest ? e.target.closest("[data-ds-opt],[data-ds-reveal],[data-ds-reset],[data-ds-resetall],[data-ds-wrong]") : null;
  if (!t) return;
  if (t.hasAttribute("data-ds-opt")) {
    var n = t.getAttribute("data-ds-opt"), v = t.getAttribute("data-ds-v");
    if (DS.ans[n] === 0 || DS.ans[n] === 1) return;
    DS.ans[n] = (v === "1") ? 1 : 0; dsSave(); dsRefresh(); return;
  }
  if (t.hasAttribute("data-ds-reveal")) { DS.ans[t.getAttribute("data-ds-reveal")] = "r"; dsSave(); dsRefresh(); return; }
  if (t.hasAttribute("data-ds-reset")) { delete DS.ans[t.getAttribute("data-ds-reset")]; dsSave(); dsRefresh(); return; }
  if (t.hasAttribute("data-ds-resetall")) { DS.ans = {}; DS.wrongOnly = false; dsSave(); dsRefresh(); return; }
  if (t.hasAttribute("data-ds-wrong")) { DS.wrongOnly = !DS.wrongOnly; dsRefresh(); return; }
});

/* ================= image events ================= */
document.addEventListener("click", function (e) {
  var t = e.target.closest ? e.target.closest("[data-img],[data-imgclose]") : null;
  var v = document.getElementById("imgview");
  if (t && t.hasAttribute("data-img")) { openImage(parseInt(t.getAttribute("data-img"), 10)); return; }
  if (t && t.hasAttribute("data-imgclose")) { closeImage(); return; }
  if (v && v.classList.contains("open") && e.target === v) { closeImage(); return; }
});
document.addEventListener("keydown", function (e) {
  var v = document.getElementById("imgview");
  if (!v || !v.classList.contains("open")) return;
  if (e.key === "Escape") closeImage();
});
document.addEventListener("keydown", function (e) {
  if (e.key !== "Enter" && e.key !== " ") return;
  var t = e.target.closest ? e.target.closest("[data-img]") : null;
  if (t) { e.preventDefault(); openImage(parseInt(t.getAttribute("data-img"), 10)); }
});
