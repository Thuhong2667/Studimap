/* Flashcard tự tạo cho Studimap.
   Cách gắn: trong setup.html, dán dòng này NGAY SAU <script src="setup-data.js"></script>
   <script src="flashcard.js" defer></script> */
(function () {
  "use strict";
  const KEY = "studimap-flashcards";           // tên ngăn lưu trong trình duyệt
  const store = () => window.StudimapData.store;
  let cards = [], major = "", queue = [], total = 0, firstTry = 0, missed = new Set(), editId = null;

  // Đọc/ghi có try vì trình duyệt có thể chặn localStorage
  try { cards = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cards)); } catch (e) { alert("Không lưu được thẻ trên trình duyệt này."); } };

  document.head.insertAdjacentHTML("beforeend", `<style>
  #fc-open{position:fixed;right:16px;bottom:16px;z-index:50;padding:14px 20px;border:0;border-radius:999px;background:#0B1F3A;color:#fff;font:bold 15px Arial;cursor:pointer}
  #fc-open[hidden]{display:none}
  #fc{width:min(440px,92vw);max-height:88vh;border:2px solid #C9A227;border-radius:16px;padding:18px;margin:auto;background:#F8F7F3;color:#0B1F3A;font-family:Arial}
  #fc::backdrop{background:rgba(11,31,58,.6)}
  #fc select,#fc textarea{width:100%;box-sizing:border-box;margin:6px 0;padding:10px;font:14px Arial;border:1px solid #bbb;border-radius:8px;background:#fff;color:#0B1F3A;resize:vertical;width:100%;field-sizing:content}
  #fc button{padding:9px 14px;margin:4px 4px 0 0;border:1px solid #0B1F3A;border-radius:8px;background:#fff;color:#0B1F3A;cursor:pointer}
  #fc .main{background:#0B1F3A;color:#fff}
  #fc .row{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #ddd;padding:6px 0;overflow-wrap:anywhere}
  #fc .row>div{flex-shrink:0;white-space:nowrap}
  #fc .row>span{min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
  #fc-game{text-align:center}
  #fc .card{display:block;width:100%;min-height:170px;margin:10px 0;font-size:19px;white-space:pre-wrap;overflow-wrap:anywhere;border:2px solid #C9A227}
  </style>`);

  document.body.insertAdjacentHTML("beforeend", `
  <button id="fc-open" type="button" hidden>Flashcard của tôi</button>
  <dialog id="fc" aria-label="Flashcard của tôi">
    <select id="fc-lesson" aria-label="Chọn bài học"></select>
    <div id="fc-edit">
      <textarea id="fc-front" rows="2" placeholder="Mặt trước: câu hỏi"></textarea>
      <textarea id="fc-back" rows="2" placeholder="Mặt sau: đáp án"></textarea>
      <div style="text-align:right">
        <button type="button" id="fc-close">Đóng</button>
        <button type="button" id="fc-add" class="main">Thêm thẻ</button>
        <button type="button" id="fc-play">Ôn tập</button>
      </div>
      <div id="fc-list" style="margin-top:16px"></div>
    </div>
    <div id="fc-game" hidden></div>
  </dialog>`);

  const $ = (id) => document.getElementById(id);
  // Chỉ lấy thẻ đúng ngành và đúng bài đang chọn
  const deck = () => cards.filter((c) => c.major === major && c.lessonId === $("fc-lesson").value);

  function makeButton(text, onClick, cls) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = text; b.onclick = onClick; if (cls) b.className = cls;
    return b;
  }

  function resetForm() { editId = null; $("fc-front").value = $("fc-back").value = ""; $("fc-add").textContent = "Thêm thẻ"; }

  function showList() {
    $("fc-game").hidden = true; $("fc-edit").hidden = false; $("fc-lesson").disabled = false;
    const list = $("fc-list"); list.textContent = "";
    deck().forEach((c) => {
      const row = document.createElement("div"); row.className = "row";
      const name = document.createElement("span");
      name.textContent = c.front;   // textContent: chữ người dùng gõ không bị chạy thành mã HTML
      const actions = document.createElement("div");
      actions.append(
        makeButton("Sửa", () => { editId = c.id; $("fc-front").value = c.front; $("fc-back").value = c.back; $("fc-add").textContent = "Lưu thẻ"; }),
        makeButton("Xóa", () => { if (confirm("Xóa thẻ này?")) { cards = cards.filter((x) => x.id !== c.id); save(); resetForm(); showList(); } })
      );
      row.append(name, actions); list.append(row);
    });
    if (!deck().length) list.textContent = "Bài này chưa có thẻ. Hãy thêm thẻ đầu tiên.";
    $("fc-play").disabled = !deck().length;
  }

  function play() {
    // Xáo thẻ (Fisher–Yates) để không học vẹt theo thứ tự
    queue = deck();
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
    total = queue.length; firstTry = 0; missed = new Set();
    $("fc-edit").hidden = true; $("fc-game").hidden = false; $("fc-lesson").disabled = true;
    showCard(false);
  }

  function showCard(flipped) {
    const game = $("fc-game"); game.textContent = "";
    const c = queue[0];
    if (!c) {
      game.append(`🎉 Xong! Nhớ ngay ${firstTry}/${total} thẻ. `, makeButton("Chơi lại", play, "main"), makeButton("Về danh sách", showList));
      return;
    }
    const face = makeButton(flipped ? c.back : c.front, () => showCard(!flipped), "card");
    game.append(`Còn ${queue.length} thẻ. Chạm thẻ để lật.`, face);
    if (flipped) game.append(
      makeButton("Nhớ", () => { queue.shift(); if (!missed.has(c.id)) firstTry++; showCard(false); }, "main"),
      // Chưa nhớ: đưa thẻ xuống cuối hàng để gặp lại
      makeButton("Chưa nhớ", () => { missed.add(c.id); queue.push(queue.shift()); showCard(false); })
    );
    game.append(makeButton("Dừng", showList));
    face.focus();
  }

  $("fc-open").onclick = async () => {
    // Lấy ngành người dùng đã chọn nên dùng được cho mọi ngành
    major = (await store().getState()).major;
    const stages = await store().getRoadmap(major);
    const select = $("fc-lesson"); select.textContent = "";
    stages.flatMap((s) => s.lessons).forEach((l) => select.add(new Option(l.name, l.id)));
    resetForm(); showList(); $("fc").showModal();
  };
  $("fc-close").onclick = () => $("fc").close();
  $("fc-lesson").onchange = () => { resetForm(); showList(); };
  $("fc-play").onclick = play;
  $("fc-add").onclick = () => {
    const front = $("fc-front").value.trim(), back = $("fc-back").value.trim();
    if (!front || !back) return alert("Hãy nhập cả hai mặt thẻ.");
    const old = cards.find((c) => c.id === editId);
    if (old) Object.assign(old, { front, back });
    else cards.push({ id: Date.now(), major, lessonId: $("fc-lesson").value, front, back });
    save(); resetForm(); showList();
  };

  // Chỉ hiện nút khi đang ở màn lộ trình
  const screen = $("screen-roadmap");
  const toggle = () => { $("fc-open").hidden = screen.hidden; };
  new MutationObserver(toggle).observe(screen, { attributes: true, attributeFilter: ["hidden"] });
  toggle();
})();
