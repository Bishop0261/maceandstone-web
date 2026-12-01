// Mace and Stone — small progressive enhancements. The site works without this file.
(function () {
  // AI referrals (AEO tip 24): log visits that come from AI assistants as their own Umami
  // event, "ai-referral", so they don't disappear inside "organic". Umami also keeps the raw referrer.
  try {
    var AI = [["chatgpt.com", "ChatGPT"], ["chat.openai.com", "ChatGPT"], ["perplexity.ai", "Perplexity"],
              ["gemini.google.com", "Gemini"], ["copilot.microsoft.com", "Copilot"], ["claude.ai", "Claude"],
              ["you.com", "You.com"], ["phind.com", "Phind"]];
    var ref = (document.referrer || "").toLowerCase();
    var utm = (new URLSearchParams(location.search).get("utm_source") || "").toLowerCase();
    var hit = AI.filter(function (a) { return ref.indexOf(a[0]) !== -1 || utm.indexOf(a[0].split(".")[0]) !== -1; })[0];
    if (hit) {
      var send = function () { if (window.umami) window.umami.track("ai-referral", { source: hit[1], page: location.pathname }); };
      if (window.umami) send(); else window.addEventListener("load", send);
    }
  } catch (err) { /* analytics must never break the page */ }

  // Industry tabs (home page pricing). Without JS, all three panels show one after another.
  document.querySelectorAll("[data-tabs]").forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (focus) tabs[i].focus();
      document.querySelectorAll("[data-niche-label]").forEach(function (el) { el.textContent = tabs[i].dataset.label; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i, false); });
      t.addEventListener("keydown", function (e) {
        var n = tabs.length, k = e.key;
        if (k === "ArrowRight") { e.preventDefault(); select((i + 1) % n, true); }
        if (k === "ArrowLeft") { e.preventDefault(); select((i - 1 + n) % n, true); }
        if (k === "Home") { e.preventDefault(); select(0, true); }
        if (k === "End") { e.preventDefault(); select(n - 1, true); }
      });
    });
    root.hidden = false;
    select(0, false);
  });

  // Free-mockup form: posts to the endpoint in data-endpoint (set in tools/build.py).
  document.querySelectorAll("form[data-endpoint]").forEach(function (form) {
    var status = form.querySelector(".form-status");
    form.addEventListener("submit", function (e) {
      var endpoint = form.dataset.endpoint;
      if (!endpoint) return; // no endpoint configured: fall back to the form's normal action
      e.preventDefault();
      if (!form.reportValidity()) return;
      var btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      status.className = "form-status";
      status.textContent = "Sending…";
      fetch(endpoint, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); })
        .then(function () {
          form.reset();
          status.className = "form-status ok";
          status.textContent = "Thanks. Your mockup link will arrive by email.";
          if (window.umami) window.umami.track("mockup-request");
        })
        .catch(function () {
          status.className = "form-status err";
          status.textContent = "That didn't go through. Please try again, or email hello@maceandstone.com.";
        })
        .finally(function () { btn.disabled = false; });
    });
  });
})();
