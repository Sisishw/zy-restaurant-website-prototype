/* Z&Y prototype — takeout order (pickup / delivery).
   Guests add dishes on the menu; the order is kept in localStorage and handed to the
   ordering website or delivery app at checkout, so they never pick the dishes twice.
   The hand-off itself is a placeholder in this prototype. */
(() => {
  const KEY = "zy-order";
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const money = (n) => "$" + n.toFixed(2);
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  let state = Object.assign({ mode: "pickup", items: [] }, load());
  const save = () => { localStorage.setItem(KEY, JSON.stringify(state)); render(); document.dispatchEvent(new CustomEvent("zy-order")); };

  const count = () => state.items.reduce((n, it) => n + it.qty, 0);
  const qtyOf = (en) => state.items.filter((it) => it.en === en).reduce((n, it) => n + it.qty, 0);
  const subtotal = () => state.items.reduce((n, it) => n + (it.price == null ? 0 : it.price * it.qty), 0);
  const hasMP = () => state.items.some((it) => it.price == null);

  // ---- Bar: appears only once the order has something in it
  const bar = document.createElement("button");
  bar.type = "button";
  bar.className = "order-bar";
  bar.innerHTML = '<span class="ob-l"><span class="ob-n"></span><span class="ob-t">Your order</span></span><span class="ob-r"><span class="ob-sum"></span><span class="ob-go">View</span></span>';
  const live = document.createElement("span");
  live.className = "sr-only"; live.setAttribute("aria-live", "polite");

  // ---- Panel
  const scrim = document.createElement("div");
  scrim.className = "order-scrim";
  const panel = document.createElement("div");
  panel.className = "order-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "orderTitle");
  panel.innerHTML = `
    <div class="op-head">
      <div><span class="eyebrow">Takeout · 外賣</span><h2 id="orderTitle">Your order</h2></div>
      <button type="button" class="op-x" aria-label="Close your order">×</button>
    </div>
    <div class="seg" role="radiogroup" aria-label="Pickup or delivery">
      <button type="button" role="radio" data-mode="pickup">Pickup</button>
      <button type="button" role="radio" data-mode="delivery">Delivery</button>
    </div>
    <p class="op-mode"></p>
    <ul class="op-list"></ul>
    <div class="op-empty"><p>Your order is empty.</p><p class="op-hint">Tap <b aria-hidden="true">+</b> on any dish to add it.</p></div>
    <div class="op-foot">
      <div class="op-sum"><span>Subtotal</span><b></b></div>
      <p class="op-mp">Market-price dishes are priced at checkout.</p>
      <div class="op-go"></div>
      <p class="op-carry">Your dishes carry over to checkout, so you don’t add them again.</p>
      <p class="op-ph"><b>Placeholder</b> The hand-off to online ordering isn’t connected in this prototype.</p>
    </div>`;
  document.body.append(bar, live, scrim, panel);
  const $ = (s) => panel.querySelector(s);

  function render() {
    const n = count();
    document.body.classList.toggle("has-order", n > 0);
    bar.querySelector(".ob-n").textContent = n;
    bar.querySelector(".ob-sum").textContent = money(subtotal()) + (hasMP() ? "+" : "");
    bar.setAttribute("aria-label", `Your order: ${n} item${n === 1 ? "" : "s"}, ${money(subtotal())}. View order`);
    panel.querySelectorAll(".seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.mode === state.mode)));
    $(".op-mode").textContent = state.mode === "pickup"
      ? "Ready for pickup at 655 Jackson Street, Chinatown."
      : "Delivered by Uber Eats or DoorDash. App prices may differ.";
    $(".op-list").innerHTML = state.items.map((it, i) => `
      <li>
        <div class="op-name"><b>${esc(it.en)}</b><span lang="zh-Hant">${esc(it.zh)}</span>${it.opt ? `<em>${esc(it.opt)}</em>` : ""}</div>
        <div class="op-qty" role="group" aria-label="Quantity of ${esc(it.en)}">
          <button type="button" data-q="${i}" data-d="-1" aria-label="${it.qty === 1 ? "Remove" : "One fewer"} ${esc(it.en)}">${it.qty === 1 ? "×" : "−"}</button>
          <span>${it.qty}</span>
          <button type="button" data-q="${i}" data-d="1" aria-label="One more ${esc(it.en)}">+</button>
        </div>
        <span class="op-price">${it.price == null ? "Market price" : money(it.price * it.qty)}</span>
      </li>`).join("");
    const empty = n === 0;
    $(".op-empty").hidden = !empty;
    $(".op-foot").hidden = empty;
    $(".op-sum b").textContent = money(subtotal());
    $(".op-mp").hidden = !hasMP();
    const items = `${n} item${n === 1 ? "" : "s"}`;
    $(".op-go").innerHTML = state.mode === "pickup"
      ? `<button type="button" class="btn" data-toast="Placeholder: sends your ${items} to Z&amp;Y’s online ordering for pickup">Continue to checkout</button>`
      : `<span class="op-via">Continue with</span><div class="op-apps"><button type="button" class="btn" data-toast="Placeholder: sends your ${items} to Z&amp;Y on Uber Eats">Uber Eats</button><button type="button" class="btn" data-toast="Placeholder: sends your ${items} to Z&amp;Y on DoorDash">DoorDash</button></div>`;
  }

  function add(item) {
    const id = item.en + "|" + (item.opt || "");
    const hit = state.items.find((it) => it.id === id);
    if (hit) hit.qty++; else state.items.push({ id, en: item.en, zh: item.zh || "", opt: item.opt || "", price: item.price, qty: 1 });
    save();
    live.textContent = `Added ${item.en}. ${count()} in your order.`;
    bar.classList.remove("bump"); void bar.offsetWidth; bar.classList.add("bump");
  }

  // ---- Open / close (modal: page behind is inert)
  let lastFocus;
  const others = () => [...document.body.children].filter((el) => el !== panel && el !== scrim && el.className !== "toast");
  function open() {
    lastFocus = document.activeElement;
    document.body.classList.add("order-open");
    others().forEach((el) => (el.inert = true));
    document.documentElement.style.overflow = "hidden";
    $(".op-x").focus();
  }
  function close() {
    if (!document.body.classList.contains("order-open")) return;
    document.body.classList.remove("order-open");
    others().forEach((el) => (el.inert = false));
    document.documentElement.style.overflow = "";
    (lastFocus && document.contains(lastFocus) && !lastFocus.closest("[inert]") ? lastFocus : bar).focus();
  }
  bar.addEventListener("click", open);
  scrim.addEventListener("click", close);
  $(".op-x").addEventListener("click", close);
  panel.addEventListener("click", (e) => {
    const m = e.target.closest("[data-mode]");
    if (m) { state.mode = m.dataset.mode; save(); return; }
    const q = e.target.closest("[data-q]");
    if (q) {
      const it = state.items[+q.dataset.q];
      it.qty += +q.dataset.d;
      if (it.qty <= 0) { state.items.splice(+q.dataset.q, 1); live.textContent = `Removed ${it.en}.`; }
      save();
      const again = panel.querySelector(`[data-q="${q.dataset.q}"][data-d="${q.dataset.d}"]`) || $(".op-x");
      again.focus();
    }
  });
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.stopPropagation(); close(); }
    if (e.key === "Tab") {
      const f = [...panel.querySelectorAll("button, a[href]")].filter((x) => x.offsetParent);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  addEventListener("storage", (e) => { if (e.key === KEY) { state = Object.assign({ mode: "pickup", items: [] }, load()); render(); document.dispatchEvent(new CustomEvent("zy-order")); } });

  render();
  window.ZYOrder = { add, open, close, count, qtyOf, subtotal, money };
})();
