// The page's live parts: the clip players, the two-answer example, and the sample request form. Content comes from js/content.js.
(function () {
  "use strict";

  var DATA = window.LANDING;
  var CLIPS = DATA.clips;

  // ---- Events ---------------------------------------------------------------------------------------------------------------
  // There is no analytics tool yet. Each event is announced as a DOM event "goldenparts:track" with { event, ...props }; plug the
  // approved analytics in by listening to it. Props are fixed words only: never an email, an episode link or anything typed.
  //   demo_play {clip, place} · source_episode_click {clip} · form_start · sample_request_confirmed
  function track(detail) {
    window.dispatchEvent(new CustomEvent("goldenparts:track", { detail: detail }));
  }

  // ---- Helpers --------------------------------------------------------------------------------------------------------------
  function isPlayable(c) {
    return !!(c.approved && c.video && c.poster);
  }
  function clock(seconds) {
    var s = Math.max(0, Math.round(seconds));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = String(s % 60).padStart(2, "0");
    return h > 0 ? h + ":" + String(m).padStart(2, "0") + ":" + r : m + ":" + r;
  }
  function sourceAt(url, seconds) {
    var t = Math.max(0, Math.floor(seconds));
    try {
      var u = new URL(url);
      var host = u.hostname.replace(/^www\.|^m\./, "");
      if (host === "youtube.com" || host === "youtu.be" || host === "music.youtube.com") {
        u.searchParams.set("t", t + "s");
      } else {
        u.hash = "t=" + t;
      }
      return u.toString();
    } catch (e) {
      return url;
    }
  }
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === "text") n.textContent = attrs[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    (children || []).forEach(function (c) {
      if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return n;
  }
  function byId(id) {
    return CLIPS.filter(function (c) { return c.id === id; })[0] || CLIPS[0];
  }

  // ---- What has been watched (so nobody watches the same answer twice) -------------------------------------------------------
  var state = { selected: "a", heroPlayed: false, heroTime: 0 };

  // ---- A clip ---------------------------------------------------------------------------------------------------------------
  // Never autoplays. The guest's frame is the poster and one button starts it with sound and English captions on; then the
  // browser's own controls take over. Only one clip plays at a time. A clip that is not ready is a labelled preview, no button.
  function clipPlayer(clip, opts) {
    if (!isPlayable(clip)) return clipPreview(clip, opts.className);
    var who = clip.guest.name || "the guest";
    var length = clip.durationSeconds ? clock(clip.durationSeconds) : null;
    var startAt = opts.startAt || 0;

    var video = el("video", {
      class: "lp-clip-video",
      poster: clip.poster,
      preload: "none",
      playsinline: true,
      tabindex: "-1",
      "aria-label": who + (clip.episode.title ? ", from \u201c" + clip.episode.title + "\u201d" : "") + (length ? ", " + length : ""),
    }, [
      el("source", { src: clip.video, type: "video/mp4" }),
      clip.captions ? el("track", { kind: "captions", src: clip.captions, srclang: "en", label: "English", default: true }) : null,
    ]);
    video.addEventListener("play", function () {
      document.querySelectorAll("video").forEach(function (v) { if (v !== video) v.pause(); });
      track({ event: "demo_play", clip: clip.id, place: opts.place });
      if (opts.onPlay) opts.onPlay();
    });
    video.addEventListener("timeupdate", function () { if (opts.onTime) opts.onTime(video.currentTime); });
    video.addEventListener("ended", function () { if (opts.onEnded) opts.onEnded(); });

    var wrap = el("div", { class: "lp-clip " + (opts.className || "") }, [video]);
    var button = el("button", { type: "button", class: "lp-play", onclick: start }, [
      el("span", { class: "lp-play-disc", "aria-hidden": "true" }, [svgPlay()]),
      el("span", { class: "lp-play-label" }, [
        startAt > 0 ? "Play from where you left off" : "Play " + who + "\u2019s answer",
        length ? el("span", { class: "lp-tc", text: " \u00b7 " + length }) : null,
      ]),
    ]);
    wrap.appendChild(button);

    function start() {
      wrap.setAttribute("data-started", "");
      video.controls = true;
      video.tabIndex = 0;
      for (var i = 0; i < video.textTracks.length; i++) {
        var t = video.textTracks[i];
        if (t.kind === "captions" || t.kind === "subtitles") t.mode = "showing";
      }
      if (startAt > 0 && video.currentTime < startAt) video.currentTime = startAt;
      button.remove();
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
      requestAnimationFrame(function () { video.focus(); });
    }
    return wrap;
  }
  function svgPlay() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("width", "28"); svg.setAttribute("height", "28"); svg.setAttribute("focusable", "false");
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M8 5.5v13l11-6.5-11-6.5Z"); path.setAttribute("fill", "currentColor");
    svg.appendChild(path);
    return svg;
  }
  function clipPreview(clip, className) {
    var missing = [];
    if (!clip.approved) missing.push("approval");
    if (!clip.video) missing.push("video");
    if (!clip.poster) missing.push("guest frame");
    if (!clip.captions) missing.push("English captions");
    var id = clip.id.toUpperCase();
    return el("div", { class: "lp-clip lp-clip-preview " + (className || ""), role: "note", "aria-label": "Preview: example clip " + id + " is not added yet" }, [
      el("span", { class: "lp-preview-badge", text: "Preview" }),
      el("div", { class: "lp-preview-body" }, [
        el("p", { class: "lp-preview-title", text: "Answer " + id + " goes here" }),
        el("p", { class: "lp-preview-text", text: "A real answer from the archive, with English captions." }),
        el("p", { class: "lp-preview-need", text: "Still needed: " + missing.join(", ") + "." }),
      ]),
    ]);
  }

  // ---- Hero -----------------------------------------------------------------------------------------------------------------
  var heroSlot = document.getElementById("hero-clip");
  heroSlot.replaceChildren(clipPlayer(CLIPS[0], {
    place: "hero",
    className: "lp-hero-clip",
    onPlay: function () { state.heroPlayed = true; },
    onTime: function (t) { state.heroTime = t; },
    onEnded: function () { state.heroTime = 0; },
  }));

  document.querySelectorAll("[data-watch-example]").forEach(function (a) {
    a.addEventListener("click", function () {
      document.querySelectorAll("video").forEach(function (v) { v.pause(); });
      if (state.heroPlayed) select("b", false);
    });
  });

  // ---- The example: one question, two answers ----------------------------------------------------------------------------------
  var tablist = document.getElementById("lp-tabs");
  var panel = document.getElementById("lp-answer");

  function renderTabs() {
    tablist.replaceChildren.apply(tablist, CLIPS.map(function (c) {
      var on = c.id === state.selected;
      return el("button", {
        type: "button", role: "tab", id: "lp-tab-" + c.id, class: "lp-tab",
        "aria-selected": on ? "true" : "false", "aria-controls": "lp-answer", tabindex: on ? "0" : "-1",
        onclick: function () { select(c.id, false); },
      }, [
        el("span", { class: "lp-tab-n", text: "Answer " + c.id.toUpperCase() }),
        el("span", { class: "lp-tab-who", text: c.guest.name || "Guest to be added" }),
        el("span", { class: "lp-tab-meta" }, [
          c.episode.title || "Episode to be added",
          c.durationSeconds ? el("span", { class: "lp-tc", text: " \u00b7 " + clock(c.durationSeconds) }) : null,
        ]),
        c.id === "a" && state.heroPlayed ? el("span", { class: "lp-tab-seen", text: "Started above" }) : null,
      ]);
    }));
  }

  function renderPanel() {
    var clip = byId(state.selected);
    var resumeAt = clip.id === "a" && state.heroPlayed ? state.heroTime : 0;
    panel.setAttribute("aria-labelledby", "lp-tab-" + clip.id);
    panel.replaceChildren(clipPlayer(clip, { place: "demo", startAt: resumeAt, className: "lp-demo-clip" }), facts(clip));
  }

  function select(id, focus) {
    if (state.selected !== id) {
      state.selected = id;
      renderPanel();
    }
    renderTabs();
    if (focus) document.getElementById("lp-tab-" + id).focus();
  }

  tablist.addEventListener("keydown", function (e) {
    var i = CLIPS.findIndex(function (c) { return c.id === state.selected; });
    var next = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % CLIPS.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + CLIPS.length) % CLIPS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = CLIPS.length - 1;
    else return;
    e.preventDefault();
    select(CLIPS[next].id, true);
  });

  function missing() {
    return el("span", { class: "lp-missing", text: "To be added" });
  }
  function facts(clip) {
    var ready = isPlayable(clip);
    var start = clip.startsAt, dur = clip.durationSeconds, length = clip.episode.lengthSeconds;
    var dl = el("dl", { class: "lp-dl" }, [
      el("div", {}, [el("dt", { text: "Guest" }), el("dd", {}, [clip.guest.name || missing(), clip.guest.role ? el("span", { class: "lp-dd-sub", text: clip.guest.role }) : null])]),
      el("div", {}, [el("dt", { text: "Episode" }), el("dd", {}, [clip.episode.title || missing()])]),
      el("div", {}, [el("dt", { text: "Clip" }), el("dd", { class: "lp-tc" }, [
        dur != null ? clock(dur) : missing(),
        start != null ? el("span", { class: "lp-dd-sub", text: "from " + clock(start) + " in the episode" }) : null,
      ])]),
    ]);

    var line;
    if (start == null || dur == null || !length) {
      line = el("div", { class: "lp-line lp-line-empty", "aria-hidden": "true" }, [el("span", { class: "lp-line-track" })]);
    } else {
      var left = Math.min(100, (start / length) * 100);
      var width = Math.max(0.8, Math.min(100 - left, (dur / length) * 100));
      line = el("figure", { class: "lp-line", "aria-label": "The clip is " + clock(dur) + " of a " + clock(length) + " episode, starting at " + clock(start) + "." }, [
        el("span", { class: "lp-line-track" }, [el("span", { class: "lp-line-gold", style: "left:" + left + "%;width:" + width + "%" })]),
        el("figcaption", { class: "lp-line-times lp-tc" }, [el("span", { text: "0:00" }), el("span", { text: clock(length) })]),
      ]);
    }

    var link;
    if (ready && clip.episode.url && start != null) {
      link = el("a", {
        class: "lp-source", href: sourceAt(clip.episode.url, start), target: "_blank", rel: "noopener noreferrer",
        onclick: function () { track({ event: "source_episode_click", clip: clip.id }); },
      }, [
        el("span", { class: "lp-source-text", text: "Watch in the full episode" }),
        el("span", { class: "lp-dd-sub lp-tc", text: "opens at " + clock(start) }),
        el("span", { class: "lp-sr", text: " (opens in a new tab)" }),
      ]);
    } else {
      link = el("p", { class: "lp-source lp-source-off", text: "The link to the full episode appears once this clip is added." });
    }
    return el("div", { class: "lp-facts" }, [dl, line, link]);
  }

  renderTabs();
  renderPanel();

  // ---- The sample request form ----------------------------------------------------------------------------------------------
  // Success is shown ONLY when the endpoint answered 2xx. On any failure the visitor's words stay in the fields.
  var form = document.getElementById("lp-form");
  var endpoint = DATA.sampleRequestEndpoint;
  var urlIn = document.getElementById("lp-url");
  var emailIn = document.getElementById("lp-email");
  var btn = document.getElementById("lp-form-btn");
  var live = document.getElementById("lp-form-live");
  var started = false;
  var sending = false;

  if (!endpoint) {
    var flag = el("p", { class: "lp-form-flag", id: "lp-form-offline" }, [
      el("b", { text: "Preview:" }), " this form is not connected yet. Nothing you type here is sent or saved.",
    ]);
    form.insertBefore(flag, form.firstChild);
    form.setAttribute("aria-describedby", "lp-form-offline");
  }

  function setError(input, message) {
    var id = input.id + "-err";
    var old = document.getElementById(id);
    if (old) old.remove();
    if (message) {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", id);
      input.parentNode.appendChild(el("p", { class: "lp-field-err", id: id, text: message }));
    } else {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }
  }
  function say(message) {
    live.replaceChildren(message ? el("p", { class: "lp-form-error", role: "alert", text: message }) : "");
  }
  [urlIn, emailIn].forEach(function (input) {
    input.addEventListener("input", function () {
      if (!started) { started = true; track({ event: "form_start" }); }
      if (input.getAttribute("aria-invalid")) setError(input, null);
      say(null);
    });
  });
  function isHttpUrl(text) {
    try {
      var u = new URL(text);
      return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.indexOf(".") > 0;
    } catch (e) { return false; }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sending) return;
    var episodeUrl = urlIn.value.trim();
    var email = emailIn.value.trim();
    var urlErr = !episodeUrl ? "Paste the link to an episode." : !isHttpUrl(episodeUrl) ? "That doesn\u2019t look like a link. It should start with https://" : null;
    var emailErr = !email ? "Add the email we should send the sample to." : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Check the email address." : null;
    setError(urlIn, urlErr);
    setError(emailIn, emailErr);
    if (urlErr) return urlIn.focus();
    if (emailErr) return emailIn.focus();

    if (!endpoint) {
      say("This form isn\u2019t connected yet, so nothing was sent. Your link and email are still here.");
      return;
    }
    sending = true;
    btn.disabled = true;
    btn.querySelector(".lp-form-btn-text").textContent = "Sending\u2026";
    say(null);
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ episodeUrl: episodeUrl, email: email }),
    }).then(function (res) {
      if (!res.ok) throw new Error(String(res.status));
      var done = el("div", { class: "lp-form-done", role: "status", tabindex: "-1" }, [
        el("p", { class: "lp-form-done-title", text: "Got it. Your request is saved." }),
        el("p", { text: "We\u2019ll look for a moment worth sharing in that episode and email you when your sample clip is ready." }),
      ]);
      form.replaceWith(done);
      done.focus();
      track({ event: "sample_request_confirmed" });
    }).catch(function () {
      say("Your request didn\u2019t go through, so nothing was saved. Your link and email are still here: please try again.");
    }).finally(function () {
      sending = false;
      btn.disabled = false;
      btn.querySelector(".lp-form-btn-text").textContent = "Request my sample clip";
    });
  });
})();
