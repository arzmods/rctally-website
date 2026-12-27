/* Every email button opens a small menu, so it works even when the
   phone or computer has no email app set up. */
(function () {
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return; /* old browsers: plain email link */
  var css = document.createElement("style");
  css.textContent =
    ".mail-box{width:min(360px,calc(100vw - 40px));box-sizing:border-box;padding:1.4rem;border:1px solid var(--line);border-radius:16px;background:var(--surface);color:var(--ink)}" +
    ".mail-box::backdrop{background:rgba(11,10,15,.55)}" +
    ".mail-box h2{font-size:1.35rem}" +
    ".mail-box p{margin:.4rem 0 1rem;color:var(--muted);user-select:all;-webkit-user-select:all}" +
    ".mail-list{display:grid;gap:.6rem}.mail-list .btn{width:100%}" +
    ".mail-close{display:block;margin:1rem auto 0;padding:.4rem .8rem;background:none;border:0;color:var(--muted);font:inherit;text-decoration:underline;cursor:pointer}";
  document.head.appendChild(css);

  var box = document.createElement("dialog");
  box.className = "mail-box";
  box.setAttribute("aria-labelledby", "mail-title");
  box.innerHTML =
    '<h2 id="mail-title">Email RC Tally</h2><p></p><div class="mail-list">' +
    '<a class="btn ghost" data-m="gmail" target="_blank" rel="noopener">Gmail</a>' +
    '<a class="btn ghost" data-m="outlook" target="_blank" rel="noopener">Outlook</a>' +
    '<a class="btn ghost" data-m="app">My email app</a>' +
    '<button class="btn" type="button" data-m="copy">Copy email address</button>' +
    '</div><button class="mail-close" type="button">Close</button>';
  document.body.appendChild(box);
  function get(n) { return box.querySelector('[data-m="' + n + '"]'); }
  var address = "", copy = get("copy");
  /* on phones the email app is the usual choice, so it goes first */
  if (matchMedia("(pointer:coarse)").matches) box.querySelector(".mail-list").prepend(get("app"));

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a || box.contains(a)) return;
    e.preventDefault();
    var url = new URL(a.href), subject = url.searchParams.get("subject") || "";
    address = decodeURIComponent(url.pathname);
    var to = encodeURIComponent(address), su = encodeURIComponent(subject);
    box.querySelector("p").textContent = address;
    get("gmail").href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + to + (su && "&su=" + su);
    get("outlook").href = "https://outlook.live.com/mail/0/deeplink/compose?to=" + to + (su && "&subject=" + su);
    get("app").href = a.href;
    copy.textContent = "Copy email address";
    box.showModal();
  });
  copy.addEventListener("click", function () {
    function done() { copy.textContent = "Copied!"; }
    function manual() {
      var r = document.createRange(), s = getSelection();
      r.selectNodeContents(box.querySelector("p")); s.removeAllRanges(); s.addRange(r);
      var ok = false; try { ok = document.execCommand("copy"); } catch (err) {}
      copy.textContent = ok ? "Copied!" : "Press and hold the address to copy";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(address).then(done, manual);
    else manual();
  });
  box.addEventListener("click", function (e) {
    if (e.target === box || e.target.closest(".mail-close")) box.close();
  });
})();
