"use strict";
const icons = {
  logo: '<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M9 5V3h6v2M12 9v8M8 13h8"/>',
  home: '<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',
  pill: '<path d="m8 20 12-12a5.7 5.7 0 0 0-8-8L0 12a5.7 5.7 0 0 0 8 8Z" transform="translate(2 2) scale(.85)"/><path d="m8 8 8 8"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  users:
    '<circle cx="9" cy="8" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5m4-1v5l4 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  box: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 3v18M3 12h18"/>',
  edit: '<path d="m14 5 5 5M4 20l5-1L21 7l-5-5L4 14z"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  phone: '<path d="M7 3H3c-1 10 8 19 18 18v-4l-5-3-3 3-6-6 3-3z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  play: '<path d="m8 4 12 8-12 8z"/>',
  refresh: '<path d="M20 7a9 9 0 1 0 1 9m-1-13v5h-5"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18"/>',
  file: '<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h8"/>',
  heart: '<path d="M12 21 3 12a5 5 0 0 1 9-5 5 5 0 0 1 9 5z"/>',
};
const I = (n) =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n] || icons.info}</svg>`;
const E = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const KEY = "medibox-simple-v2";
let S = { meds: [], contacts: [] };
try {
  const previous = JSON.parse(
    localStorage.getItem(KEY) || localStorage.getItem("medibox-v1") || "null",
  );
  if (previous)
    S = {
      meds: (previous.meds || []).map((m) => ({
        ...m,
        slots: (m.slots || []).map((s) => ({ id: s.id, time: s.time })),
      })),
      contacts: previous.contacts || [],
    };
} catch {}
const app = document.querySelector("#app"),
  modal = document.querySelector("#modal"),
  mb = document.querySelector("#modal-body");
let timer;
function toast(t) {
  const x = document.querySelector("#toast");
  x.textContent = t;
  x.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => x.classList.remove("show"), 3000);
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
    return true;
  } catch {
    toast("Không thể lưu dữ liệu trên trình duyệt này.");
    return false;
  }
}
const routes = [
  ["schedule", "clock", "Lịch uống"],
  ["meds", "pill", "Thuốc"],
  ["family", "users", "Người thân"],
];
const brand = () =>
  `<div class="brand"><span class="logo">${I("logo")}</span>MediBox<span style="color:var(--teal);margin-left:-8px">.</span></div>`;
const button = (label, action, ico = "", cls = "") =>
  `<button type="button" class="btn ${cls}" data-action="${action}">${ico ? I(ico) : ""}${label}</button>`;
const ib = (ico, action, label, cls = "") =>
  `<button type="button" class="icon-btn ${cls}" data-action="${action}" aria-label="${label}" title="${label}">${I(ico)}</button>`;
const empty = (ico, title, desc, label, action) =>
  `<div class="empty">${I(ico)}<h3>${title}</h3><p>${desc}</p></div>`;
function render() {
  let route = location.hash.slice(1);
  if (!routes.some((r) => r[0] === route)) route = "schedule";
  const nav = routes
    .map(
      ([r, i, t]) =>
        `<button class="${route === r ? "active" : ""}" data-action="go:${r}" ${route === r ? 'aria-current="page"' : ""}>${I(i)}<span>${t}</span></button>`,
    )
    .join("");
  app.innerHTML = `<div class="shell"><aside class="sidebar">${brand()}<nav class="nav" aria-label="Điều hướng">${nav}</nav></aside><main class="main"><header class="topbar"><div>${brand()}<p class="eyebrow">MediBox / ${routes.find((r) => r[0] === route)[2]}</p><small>${new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</small></div><span class="avatar" aria-label="MediBox">MB</span></header>${{ schedule, meds, family }[route]()}</main><nav class="mobile-nav" aria-label="Điều hướng">${nav}</nav></div>`;
}
function schedule() {
  const ds = S.meds
    .flatMap((m) => m.slots.map((s) => ({ m, time: s.time })))
    .sort((a, b) => a.time.localeCompare(b.time));
  const times = [...new Set(ds.map((d) => d.time))];
  return `<div class="stack"><div class="page-head"><div><h1>Lịch uống thuốc</h1><p class="muted">Các giờ uống lặp lại hằng ngày.</p></div>${button("Thêm thuốc", "addmed", "plus", "small")}</div><section class="card hero"><div class="hero-content"><p class="eyebrow">LỊCH CỦA BẠN</p><h2 style="margin:9px 0 14px">Quản lý thuốc mỗi ngày</h2><div class="summary"><div><strong>${S.meds.length}</strong><small>Loại thuốc</small></div><div><strong>${times.length}</strong><small>Khung giờ uống</small></div><div><strong>${S.contacts.length}</strong><small>Người thân</small></div></div></div></section><section class="card"><div class="section-head"><h2>Lịch hằng ngày</h2><span class="tag">${ds.length} lượt</span></div>${
    times.length
      ? times
          .map(
            (t) =>
              `<div class="time-group"><div class="time-label">${I("clock")} ${E(t)}</div>${ds
                .filter((d) => d.time === t)
                .map(
                  ({ m }) =>
                    `<div class="item"><span class="pill-icon">${I("pill")}</span><div class="grow"><strong>${E(m.name)}</strong>${m.dose ? `<p class="muted">${E(m.dose)}</p>` : ""}${m.note ? `<p class="muted">${E(m.note)}</p>` : ""}</div>${ib("edit", "editmed:" + m.id, "Sửa giờ uống hoặc thông tin thuốc")}</div>`,
                )
                .join("")}</div>`,
          )
          .join("")
      : empty(
          "clock",
          "Chưa có lịch uống",
          "Thêm tên thuốc và giờ uống để tạo lịch của bạn.",
          "Thêm thuốc đầu tiên",
          "addmed",
        )
  }</section><section class="card between wrap"><div><h3>Người thân</h3><p class="muted">${S.contacts.length ? `${S.contacts.length} liên hệ đã lưu` : "Lưu thông tin người thân của bạn."}</p></div>${button(S.contacts.length ? "Xem liên hệ" : "Thêm người thân", S.contacts.length ? "go:family" : "addcontact", "users", "ghost")}</section></div>`;
}
function meds() {
  return `<div class="stack"><div class="page-head"><div><h1>Thuốc của tôi</h1><p class="muted">Thêm và chỉnh sửa thông tin thuốc.</p></div>${button("Thêm thuốc", "addmed", "plus", "small")}</div><section class="card">${
    S.meds.length
      ? S.meds
          .map(
            (m) =>
              `<div class="item"><span class="pill-icon">${I("pill")}</span><div class="grow"><strong>${E(m.name)}</strong>${m.dose ? `<p class="muted">${E(m.dose)}</p>` : ""}${m.note ? `<p class="muted">${E(m.note)}</p>` : ""}<div class="chips">${[
                ...m.slots,
              ]
                .sort((a, b) => a.time.localeCompare(b.time))
                .map(
                  (s) => `<span class="chip">${I("clock")} ${E(s.time)}</span>`,
                )
                .join(
                  "",
                )}</div></div><div class="item-tools">${ib("edit", "editmed:" + m.id, "Sửa thuốc")}${ib("trash", "delmed:" + m.id, "Xóa thuốc", "danger")}</div></div>`,
          )
          .join("")
      : empty(
          "pill",
          "Chưa có thuốc nào",
          "Nhập tên thuốc và các giờ uống đã được hướng dẫn.",
          "Thêm thuốc",
          "addmed",
        )
  }</section><p class="muted">Chỉ lưu thông tin theo chỉ định có sẵn. MediBox không kê đơn hoặc đề xuất liều dùng.</p></div>`;
}
function family() {
  return `<div class="stack"><div class="page-head"><div><h1>Người thân</h1><p class="muted">Quản lý thông tin liên hệ.</p></div>${button("Thêm liên hệ", "addcontact", "plus", "small")}</div><section class="card">${S.contacts.length ? S.contacts.map((c) => `<div class="item"><span class="pill-icon">${I("users")}</span><div class="grow"><strong>${E(c.name)}</strong><p class="muted">${E(c.relation)}</p><p class="phone-number">${I("phone")} ${E(c.phone)}</p></div><div class="item-tools">${ib("edit", "editcontact:" + c.id, "Sửa liên hệ")}${ib("trash", "delcontact:" + c.id, "Xóa liên hệ", "danger")}</div></div>`).join("") : empty("users", "Chưa có người thân", "Lưu tên, mối quan hệ và số điện thoại.", "Thêm người thân", "addcontact")}</section></div>`;
}
function openModal(title, body) {
  mb.innerHTML = `<div class="between" style="margin-bottom:18px"><h2>${title}</h2>${ib("close", "close", "Đóng")}</div>${body}`;
  if (!modal.open) modal.showModal();
}
function slotRow(s = { time: "07:00", id: uid() }) {
  return `<div class="slot-row" data-slot="${E(s.id)}"><input type="time" aria-label="Giờ uống" value="${E(s.time)}" required>${ib("trash", "removeslot", "Xóa giờ", "danger")}</div>`;
}
function medForm(m) {
  openModal(
    m ? "Chỉnh sửa thuốc" : "Thêm thuốc",
    `<form id="med-form" class="form" data-id="${E(m?.id)}"><div class="field"><label for="medname">Tên thuốc *</label><input id="medname" name="name" maxlength="80" required placeholder="VD: Thuốc A" value="${E(m?.name)}"></div><div class="field"><label for="dose">Liều dùng (nếu có)</label><input id="dose" name="dose" maxlength="80" placeholder="Nhập theo chỉ định" value="${E(m?.dose)}"></div><div class="field"><label>Giờ uống hằng ngày *</label><div id="slots" class="stack" style="gap:8px">${(m?.slots?.length ? m.slots : [{ time: "07:00", id: uid() }]).map(slotRow).join("")}</div>${button("Thêm giờ uống", "addslot", "plus", "small secondary")}</div><div class="field"><label for="note">Ghi chú (nếu có)</label><textarea id="note" name="note" maxlength="200" rows="2" placeholder="Ghi chú theo chỉ định">${E(m?.note)}</textarea></div><button class="btn full" type="submit">${I("check")} Lưu thuốc và lịch uống</button></form>`,
  );
}
function contactForm(c) {
  const relations = [
    "Bố / Mẹ",
    "Con",
    "Vợ / Chồng",
    "Anh / Chị / Em",
    "Người chăm sóc",
    "Khác",
  ];
  openModal(
    c ? "Chỉnh sửa liên hệ" : "Thêm người thân",
    `<form id="contact-form" class="form" data-id="${E(c?.id)}"><div class="field"><label for="cname">Tên người thân *</label><input id="cname" name="name" required maxlength="60" value="${E(c?.name)}" placeholder="VD: Mẹ"></div><div class="field"><label for="phone">Số điện thoại *</label><input id="phone" name="phone" type="tel" inputmode="tel" required maxlength="20" placeholder="Nhập số điện thoại" value="${E(c?.phone)}"></div><div class="field"><label for="rel">Mối quan hệ</label><select id="rel" name="relation">${relations.map((r) => `<option ${r === c?.relation ? "selected" : ""}>${r}</option>`).join("")}</select></div><button class="btn full" type="submit">${I("check")} Lưu người thân</button></form>`,
  );
}
function act(a, el) {
  const [k, v] = a.split(":");
  switch (k) {
    case "go":
      location.hash = v;
      break;
    case "close":
      modal.close();
      break;
    case "addmed":
      medForm();
      break;
    case "editmed":
      medForm(S.meds.find((m) => m.id === v));
      break;
    case "delmed":
      if (confirm("Xóa thuốc và các giờ uống tương ứng?")) {
        S.meds = S.meds.filter((m) => m.id !== v);
        const ok = save();
        render();
        if (ok) toast("Đã xóa thuốc.");
      }
      break;
    case "addslot": {
      const rows = mb.querySelectorAll(".slot-row");
      if (rows.length >= 12) {
        toast("Tối đa 12 giờ cho mỗi thuốc.");
        break;
      }
      mb.querySelector("#slots").insertAdjacentHTML(
        "beforeend",
        slotRow({ time: "", id: uid() }),
      );
      mb.querySelector(".slot-row:last-child input").focus();
      break;
    }
    case "removeslot":
      if (mb.querySelectorAll(".slot-row").length > 1)
        el.closest(".slot-row").remove();
      else toast("Cần ít nhất một giờ uống.");
      break;
    case "addcontact":
      contactForm();
      break;
    case "editcontact":
      contactForm(S.contacts.find((c) => c.id === v));
      break;
    case "delcontact":
      if (confirm("Xóa liên hệ này?")) {
        S.contacts = S.contacts.filter((c) => c.id !== v);
        const ok = save();
        render();
        if (ok) toast("Đã xóa liên hệ.");
      }
      break;
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]");
  if (b) act(b.dataset.action, b);
});
document.addEventListener("submit", (e) => {
  const f = e.target;
  if (!["med-form", "contact-form"].includes(f.id)) return;
  e.preventDefault();
  const d = Object.fromEntries(new FormData(f));
  if (f.id === "med-form") {
    const name = d.name.trim();
    if (!name) {
      toast("Vui lòng nhập tên thuốc.");
      return;
    }
    const slots = [...f.querySelectorAll(".slot-row")].map((r) => ({
      id: r.dataset.slot,
      time: r.querySelector("input").value,
    }));
    if (slots.some((s) => !/^([01]\d|2[0-3]):[0-5]\d$/.test(s.time))) {
      toast("Vui lòng nhập giờ uống hợp lệ.");
      return;
    }
    if (new Set(slots.map((s) => s.time)).size !== slots.length) {
      toast("Không đặt trùng giờ cho cùng một thuốc.");
      return;
    }
    const m = {
      id: f.dataset.id || uid(),
      name,
      dose: d.dose.trim(),
      note: d.note.trim(),
      slots,
    };
    if (f.dataset.id) S.meds = S.meds.map((x) => (x.id === m.id ? m : x));
    else S.meds.push(m);
  } else {
    const phone = d.phone.replace(/[\s().-]/g, "");
    if (!/^\+?\d{8,15}$/.test(phone) || !d.name.trim()) {
      toast("Nhập tên và số điện thoại hợp lệ (8–15 chữ số).");
      return;
    }
    const c = {
      id: f.dataset.id || uid(),
      name: d.name.trim(),
      phone,
      relation: d.relation,
    };
    if (f.dataset.id)
      S.contacts = S.contacts.map((x) => (x.id === c.id ? c : x));
    else S.contacts.push(c);
  }
  const ok = save();
  modal.close();
  render();
  if (ok)
    toast(
      f.id === "med-form" ? "Đã lưu thuốc và lịch uống." : "Đã lưu người thân.",
    );
});
window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
});
render();
if ("serviceWorker" in navigator && window.isSecureContext)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
