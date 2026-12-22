const SITE = {
  title: "منصة مذاكرة — تصميم وتطوير تطبيقات الهواتف المحمولة",
  course: "تصميم وتطوير تطبيقات الهواتف المحمولة",
  author: "د. سحر صلاح الدين عطية",
  college: "كلية التربية للطفولة المبكرة — جامعة القاهرة",
  bookPages: 178
};

const CHAPTERS = [1, 2, 3, 4, 5].map(function (i) { return CH[i]; });

const PROJECT = {
  title: "متطلبات تكليف الطلاب بالمشروعات",
  src: "متطلبات تكليف الطلاب بالمشروعات.pdf",
  img: "assets/deck/project/p001.webp",
  note: "ورقة الدكتورة لمتطلبات المشروع: مشكلة تربوية واضحة، الفئة المستهدفة، تصميم Figma، تطبيق بـDart وFlutter، 4–7 شاشات، تفاعلان وظيفيان على الأقل، تقويم، اختبار على أكثر من حجم شاشة، وتسليم (ملف Figma + كود + APK + تقرير)."
};

function bookImg(n) { return "assets/book/p" + String(n).padStart(3, "0") + ".webp"; }
function memoImg(n) { return "assets/deck/memo/p" + String(n).padStart(3, "0") + ".webp"; }
function deckImg(key, n) { return "assets/deck/" + key + "/p" + String(n).padStart(3, "0") + ".webp"; }
function bookCount(ch) { return ch.book.to - ch.book.from + 1; }
function printedPage(pdfPage) { var p = pdfPage - 12; return p > 0 ? "ص " + p : "غلاف الفصل"; }
function totalSlides(ch) { return ch.decks.reduce(function (s, d) { return s + d.count; }, 0); }

/* ===== PDF mode ===== */
var DECK_PDF = {
  c1a: { file: "ch1-deck", pages: 26, start: 1 },
  c1b: { file: "ch1-hybrid", pages: 1, start: 1 },
  c2a: { file: "ch2-deck", pages: 49, start: 1 },
  c3a: { file: "ch3-deck", pages: 31, start: 1 },
  c3b: { file: "ch3-figma", pages: 15, start: 1 },
  c4a: { file: "ch4-deck", pages: 37, start: 1 },
  c4b: { file: "ch4-dart-concepts", pages: 38, start: 1 },
  c5a: { file: "ch4-deck", pages: 37, start: 27 },
  c5b: { file: "ch5-part1", pages: 87, start: 1 },
  c5c: { file: "ch5-part2", pages: 58, start: 1 },
  c5d: { file: "ch5-part3", pages: 29, start: 1 },
  project: { file: "project", pages: 1, start: 1 }
};
var BOOK_PDF = { file: "book", pages: 190 };
var EXTRAS = [
  { file: "essay", pages: 2, title: "مقالي — أسئلة وإجابات", note: "ورقة إجابات نموذجية: مراحل دورة الحياة، معايير الجودة، الأنماط الأربعة، المتجاوب والمتكيف، وأبعاد تجربة المستخدم. بتراجع بيها الفصل الأول والتاني.", where: "مراجعة الفصل 1 و2" },
  { file: "coding", pages: 2, title: "تمارين برمجة Dart", note: "تمارين عملية: if للتحقق من العمر، وحلقات for للطباعة والمجموع والأرقام الزوجية وجدول الضرب.", where: "مع الفصل 4" }
];
var MEMO = {
  file: "study-guide",
  pages: 11,
  src: "المذكرة الدراسية — تصميم وتطوير تطبيقات الهواتف المحمولة.pdf",
  title: "المذكرة الدراسية",
  units: {
    1: { page: 1, label: "تطبيقات الهواتف المحمولة", span: "ص 1" },
    2: { page: 2, label: "تجربة المستخدم وواجهة المستخدم", span: "ص 2–3" },
    3: { page: 4, label: "Figma والنماذج الأولية", span: "ص 4–6" },
    4: { page: 7, label: "Dart", span: "ص 7" },
    5: { page: 8, label: "Flutter", span: "ص 8–11" }
  }
};

var SHEETS = {
  summary: {
    key: "book-summary", file: "book-summary", pages: 4,
    title: "ملخص الكتاب",
    sub: "إنفوجراف 4 صفحات — من الفكرة إلى الإطلاق",
    src: "إنفوجراف إنتاج تطبيقات الهواتف المحمولة.pdf",
    credit: "الملخص اللي الدكتورة قالت يذاكروه.",
    note: "تصميم الهاتف وتحليل المستخدم (1/4) · Figma والتفاعل (2/4) · Dart وبيئة التطوير (3/4) · Flutter والتطبيق التكاملي (4/4).",
    where: "الملخص اللي الدكتورة قالت يذاكروه"
  },
  yara: {
    key: "yara-essay", file: "yara-essay", pages: 5,
    title: "الأسئلة المقالية — يارا",
    sub: "إنفوجراف 5 صفحات — أسئلة الفصل الثاني المقالية",
    src: "إنفوجراف مراجعة الفصل الثاني.pdf",
    note: "الأسئلة المقالية للفصل الثاني بإجاباتها: أبعاد تجربة المستخدم، التصميم المتمركز حول المستخدم، رحلة المستخدم وتدفق المستخدم، هندسة المعلومات، مبادئ تصميم الواجهة، والتسلسل الهرمي البصري.",
    where: "مراجعة الفصل الثاني"
  }
};
function sheetImg(key, n) { return "assets/deck/" + key + "/p" + String(n).padStart(3, "0") + ".webp"; }

function pdfPath(file) { return "assets/pdf/" + file + ".pdf"; }
function pdfURL(file, page, zoom) { return pdfPath(file) + "#page=" + page + "&zoom=" + (zoom || "page-width"); }
function pdfIndexPath(file) { return "assets/search/" + file + ".js"; }
