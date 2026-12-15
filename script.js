(function () {
  "use strict";

  var root = document.documentElement;
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- theme toggle ---------- */
  var themeToggle = document.getElementById("themeToggle");
  var STORAGE_KEY = "kashyap-site-theme";

  function applyTheme(theme) {
    if (theme === "light" || theme === "dark") {
      root.setAttribute("data-theme", theme);
    } else {
      root.removeAttribute("data-theme");
    }

    if (themeToggle) {
      var dark = theme === "dark" ||
        (!theme && window.matchMedia("(prefers-color-scheme: dark)").matches);
      themeToggle.setAttribute("aria-label", dark ? "switch to light theme" : "switch to dark theme");
    }
  }

  var savedTheme = null;
  try { savedTheme = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  function toggleTheme() {
    var current = root.getAttribute("data-theme");
    var systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var effectiveDark = current ? current === "dark" : systemDark;
    var next = effectiveDark ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch (e) {}
    return next;
  }

  /* ---------- typing intro ---------- */
  var typedEl = document.getElementById("typed");
  var bootOutput = document.getElementById("bootOutput");
  var COMMAND = "whoami";

  function typeText(el, text, speed, cb) {
    if (prefersReduced) { el.textContent = text; if (cb) cb(); return; }

    var i = 0;
    var nextAt = 0;

    function frame(now) {
      if (!nextAt) nextAt = now + 140;

      if (now >= nextAt && i < text.length) {
        i++;
        el.textContent = text.slice(0, i);
        // a little jitter keeps the rhythm from feeling mechanical
        nextAt = now + speed * (0.7 + Math.random() * 0.7);
      }

      if (i < text.length) {
        requestAnimationFrame(frame);
      } else if (cb) {
        cb();
      }
    }

    requestAnimationFrame(frame);
  }

  if (typedEl && bootOutput) {
    function runBoot() {
      typeText(typedEl, COMMAND, 85, function () {
        setTimeout(function () {
          bootOutput.innerHTML =
            '<div>kashyap agarwal</div><div class="role">EE undergrad, VJTI</div>';
        }, 220);
      });
    }
    if (prefersReduced) {
      runBoot();
    } else {
      setTimeout(runBoot, 260);
    }
  }

  /* ---------- scrollspy ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab[data-target]"));
  var sections = tabs
    .map(function (t) { return document.getElementById(t.dataset.target); })
    .filter(Boolean);

  if (sections.length > 0) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var tab = tabs.find(function (t) { return t.dataset.target === entry.target.id; });
          if (!tab) return;
          if (entry.isIntersecting) {
            tabs.forEach(function (t) {
              t.classList.remove("active");
              t.removeAttribute("aria-current");
            });
            tab.classList.add("active");
            tab.setAttribute("aria-current", "location");
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- reveal on scroll ---------- */
  var revealTargets = document.querySelectorAll("section:not(.in-view)");
  if (revealTargets.length > 0) {
    var reveal = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealTargets.forEach(function (s) { reveal.observe(s); });
  }

  /* ---------- pipeline progress nav (Idea 1) ---------- */
  var stepTitles = document.querySelectorAll('.step-title');
  var pipelineNavItems = document.querySelectorAll('.pipeline-nav-item');
  
  if (stepTitles.length > 0 && pipelineNavItems.length > 0) {
    var stepSpy = new IntersectionObserver(
      function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            var id = entry.target.id;
            pipelineNavItems.forEach(function(item) {
              if (item.getAttribute('href') === '#' + id) {
                item.classList.add('active');
              } else {
                item.classList.remove('active');
              }
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );
    stepTitles.forEach(function(title) { stepSpy.observe(title); });
  }

  /* ---------- blog scroll-tied progress animation ---------- */
  function updateScrollAnimations() {
    var containers = document.querySelectorAll('.token-list, .ast-svg-container');
    var wh = window.innerHeight || document.documentElement.clientHeight;
    
    containers.forEach(function(container) {
      var rect = container.getBoundingClientRect();
      
      var start = wh * 0.75;
      var end = wh * 0.25;
      
      var progress = (start - rect.top) / (start - end);
      progress = Math.max(0, Math.min(1, progress));
      
      var items = container.querySelectorAll('.token, .ast-node, .ast-edge');
      var visibleCount = Math.floor(progress * items.length);
      
      items.forEach(function(item, i) {
        if (i < visibleCount) {
          item.classList.add('visible');
        } else {
          item.classList.remove('visible');
        }
      });
    });
  }

  if (prefersReduced) {
    document.querySelectorAll('.token, .ast-node, .ast-edge').forEach(function(el) {
      el.classList.add('visible');
    });
  } else {
    var ticking = false;
    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(function() {
          updateScrollAnimations();
          ticking = false;
        });
        ticking = true;
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateScrollAnimations();
  }

  /* ---------- cross-referencing hover (Idea 3) ---------- */
  var refElements = document.querySelectorAll('[data-ref]');
  refElements.forEach(function(el) {
    el.addEventListener('mouseover', function() {
      var ref = el.getAttribute('data-ref');
      document.querySelectorAll('[data-ref="' + ref + '"]').forEach(function(match) {
        match.classList.add('highlight-ref');
      });
    });
    el.addEventListener('mouseout', function() {
      var ref = el.getAttribute('data-ref');
      document.querySelectorAll('[data-ref="' + ref + '"]').forEach(function(match) {
        match.classList.remove('highlight-ref');
      });
    });
  });

  /* ---------- clock + uptime ---------- */
  var clockEl = document.getElementById("clock");
  var uptimeEl = document.getElementById("uptime");
  
  if (clockEl && uptimeEl) {
    var start = Date.now();
    function pad(n) { return String(n).padStart(2, "0"); }

    function tick() {
      var now = new Date();
      clockEl.textContent = pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
      var elapsed = Math.floor((Date.now() - start) / 1000);
      var m = Math.floor(elapsed / 60), s = elapsed % 60;
      uptimeEl.textContent = "uptime " + (m ? m + "m " : "") + s + "s";
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- interactive terminal ---------- */
  var termLog = document.getElementById("termLog");
  var termInput = document.getElementById("termInput");
  var termPromptEl = document.getElementById("termPrompt");

  if (termLog && termInput) {
    var PROMPT_HTML =
      '<span class="p-user">kashyap</span><span class="p-at">@</span>' +
      '<span class="p-host">sra</span><span class="p-path">:~$</span>';

    if (termPromptEl) termPromptEl.innerHTML = PROMPT_HTML;

    var history = [];
    var historyIndex = -1;

    var COMMANDS = {
      help: function () {
        return [
          "available commands:",
          "  about      who i am",
          "  projects   what i've built",
          "  now        what i'm working on",
          "  contact    how to reach me",
          "  whoami     just the name",
          "  clear      clear this terminal",
          "  sudo ...   nice try",
          "",
          "tab autocompletes · up/down walks history."
        ].join("\n");
      },
      about: function () {
        return "EE undergrad at VJTI. into computer architecture, compilers, LLVM internals.\noutside of tech, i really enjoy video editing and cooking.";
      },
      projects: function () {
        return "BlazeScript is a programming language with its frontend written from scratch\nin C++ and its backend powered by LLVM. github.com/kashyap404/BlazeScript";
      },
      now: function () {
        return [
          "two threads right now:",
          "  regaware  register-aware modulo scheduling",
          "  bmc       verifying designs before netlist generation"
        ].join("\n");
      },
      contact: function () {
        return "github.com/kashyap404\nlinkedin.com/in/kashyap-agarwal-04642b395\nx.com/Complexity266";
      },
      whoami: function () {
        return "kashyap agarwal";
      },
      clear: function () {
        termLog.innerHTML = "";
        return null;
      }
    };

    function scrollToEnd() {
      if (prefersReduced) {
        termLog.scrollTop = termLog.scrollHeight;
      } else {
        termLog.scrollTo({ top: termLog.scrollHeight, behavior: "smooth" });
      }
    }

    function makeLine(text, cls) {
      var div = document.createElement("div");
      div.className = "term-line" + (cls ? " " + cls : "");
      div.textContent = text;
      return div;
    }

    function printBlock(lines, cls) {
      lines.forEach(function (text, i) {
        var div = makeLine(text, cls);
        if (i > 0 && !prefersReduced) {
          div.style.animationDelay = Math.min(i * 16, 160) + "ms";
        }
        termLog.appendChild(div);
      });
      scrollToEnd();
    }

    function echoCommand(text) {
      var div = document.createElement("div");
      div.className = "term-line echo";

      var prompt = document.createElement("span");
      prompt.className = "term-prompt";
      prompt.innerHTML = PROMPT_HTML;

      div.appendChild(prompt);
      div.appendChild(document.createTextNode(" " + text));
      termLog.appendChild(div);
    }

    function runCommand(raw) {
      var input = raw.trim();
      if (!input) return;

      echoCommand(input);
      history.push(input);
      historyIndex = history.length;

      var parts = input.split(/\s+/);
      var cmd = parts[0].toLowerCase();
      var args = parts.slice(1);

      if (cmd === "sudo") {
        printBlock(["nice try. permission denied."], "err");
      } else if (COMMANDS[cmd]) {
        var out = COMMANDS[cmd](args);
        if (out) printBlock(String(out).split("\n"));
      } else {
        printBlock(["command not found: " + cmd + " (try 'help')"], "err");
      }

      scrollToEnd();
    }

    function moveCaretToEnd() {
      termInput.selectionStart = termInput.selectionEnd = termInput.value.length;
    }

    var TERM_NAMES = Object.keys(COMMANDS).concat(["sudo"]);

    function completeInput() {
      var value = termInput.value;

      if (!value.trim()) {
        printBlock([TERM_NAMES.slice().sort().join("  ")], "muted");
        return;
      }

      var cmd = value.trim().toLowerCase();
      if (/\s/.test(cmd)) return;

      var matches = TERM_NAMES.filter(function (c) { return c.indexOf(cmd) === 0; });
      if (matches.length === 1) {
        termInput.value = matches[0] + " ";
      } else if (matches.length > 1) {
        printBlock([matches.sort().join("  ")], "muted");
      }

      moveCaretToEnd();
    }

    termInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var val = termInput.value;
        runCommand(val);
        termInput.value = "";
        historyIndex = history.length;
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (historyIndex > 0) {
          historyIndex--;
          termInput.value = history[historyIndex];
          moveCaretToEnd();
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (historyIndex < history.length - 1) {
          historyIndex++;
          termInput.value = history[historyIndex];
        } else {
          historyIndex = history.length;
          termInput.value = "";
        }
        moveCaretToEnd();
      } else if (e.key === "Tab") {
        e.preventDefault();
        completeInput();
      } else if (e.ctrlKey && (e.key === "l" || e.key === "L")) {
        e.preventDefault();
        termLog.innerHTML = "";
      } else if (e.ctrlKey && (e.key === "c" || e.key === "C")) {
        e.preventDefault();
        if (termInput.value) {
          echoCommand(termInput.value + "^C");
          termInput.value = "";
        }
      }
    });

    var termElement = document.getElementById("term");
    if (termElement) {
      termElement.addEventListener("click", function () {
        if (String(window.getSelection()) !== "") return;
        termInput.focus();
      });
    }
  }

  /* smooth-scroll fallback for same-page anchor links */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
    });
  });
})();