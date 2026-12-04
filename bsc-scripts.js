// === Guest Table Search & Sort ===
window.BSC = window.BSC || {};

BSC.enableGuestListTable = function () {
  // Load Font Awesome (for sort icons)
  (function loadFontAwesome() {
    if (!document.querySelector('link[href*="font-awesome"]')) {
      const faLink = document.createElement('link');
      faLink.rel = 'stylesheet';
      faLink.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css';
      faLink.crossOrigin = 'anonymous';
      document.head.appendChild(faLink);
    }
  })();

  function initGuestTables() {
    const tables = document.querySelectorAll("table.guestTable");

    tables.forEach((table) => {
      if (table.dataset.initialized === "true") return;
      table.dataset.initialized = "true";

      // Insert search input above .TableWrapper (or fallback above table)
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = "Search...";
      input.className = "guestTableSearchInput";

      const wrapper = table.closest('.TableWrapper');
      if (wrapper && wrapper.parentNode) {
        wrapper.parentNode.insertBefore(input, wrapper);
      } else {
        table.parentNode.insertBefore(input, table);
      }

      input.addEventListener("keyup", function () {
        const filter = this.value.toLowerCase();
        const rows = table.querySelectorAll("tbody tr");
        rows.forEach(row => {
          const text = row.textContent.toLowerCase();
          row.style.display = text.includes(filter) ? "" : "none";
        });
      });

      // Sortable headers with icons
      const headers = table.querySelectorAll("th");
      headers.forEach((header, colIndex) => {
        header.style.cursor = "pointer";

        if (!header.querySelector('.sort-icon')) {
          const icon = document.createElement('span');
          icon.className = 'sort-icon fas fa-sort';
          header.appendChild(icon);
        }

        header.addEventListener("click", () => sortTableByColumn(table, colIndex));
      });

      function sortTableByColumn(table, columnIndex) {
        const rows = Array.from(table.querySelectorAll("tbody tr"));
        const isAsc = table.getAttribute("data-sort-col") == columnIndex && table.getAttribute("data-sort-dir") !== "asc";

        rows.sort((a, b) => {
          const aText = a.children[columnIndex].textContent.trim().toLowerCase();
          const bText = b.children[columnIndex].textContent.trim().toLowerCase();
          return aText.localeCompare(bText) * (isAsc ? 1 : -1);
        });

        rows.forEach(row => table.querySelector("tbody").appendChild(row));
        table.setAttribute("data-sort-col", columnIndex);
        table.setAttribute("data-sort-dir", isAsc ? "asc" : "desc");

        table.querySelectorAll("th").forEach((header, i) => {
          const icon = header.querySelector('.sort-icon');
          if (icon) {
            icon.className = 'sort-icon fas ' + (
              i === columnIndex
                ? (isAsc ? 'fa-sort-up' : 'fa-sort-down')
                : 'fa-sort'
            );
          }
        });
      }
    });
  }

  // Wait for the table to appear in the DOM
  function waitForElement(selector, callback, maxAttempts = 20, delay = 300) {
    let attempts = 0;
    const interval = setInterval(() => {
      const el = document.querySelector(selector);
      if (el) {
        clearInterval(interval);
        callback(el);
      } else if (++attempts >= maxAttempts) {
        clearInterval(interval);
        console.warn("BSC: Element not found:", selector);
      }
    }, delay);
  }

  waitForElement("table.guestTable", initGuestTables);
};

// ✅ Run regardless of document load timing
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", function () {
    BSC.enableGuestListTable();
  });
} else {
  BSC.enableGuestListTable();
}

// 🚀 Form testing
function waitForElement(selector, callback, retries = 20, delay = 300) {
  const el = document.querySelector(selector);
  if (el) {
    console.log("Found element:", selector);
    callback(el);
  } else if (retries > 0) {
    console.log("Waiting for element:", selector);
    setTimeout(() => waitForElement(selector, callback, retries - 1, delay), delay);
  } else {
    console.warn("Failed to find element:", selector);
  }
}

waitForElement(".bsc-rsvp-form", () => {
  const table = document.querySelector(".bsc-rsvp-form");
  const eventCell = table.querySelector(".bsc-event");
  const tshirtCell = table.querySelector(".bsc-tshirt");
  const notesCell = table.querySelector(".bsc-notes");
  const nameCell = table.querySelector(".bsc-name");
  const emailCell = table.querySelector(".bsc-email");
  const submitButton = table.querySelector(".bsc-submit");
  const confirmation = table.querySelector(".bsc-confirmation");

  // Add or find .bsc-user-info row
  let userInfo = table.querySelector(".bsc-user-info");
  if (!userInfo) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.setAttribute("colspan", "2");
    const strong = document.createElement("strong");
    strong.className = "bsc-user-info";
    cell.appendChild(strong);
    row.appendChild(cell);
    const tbody = table.querySelector("tbody");
    if (tbody) {
      tbody.insertBefore(row, tbody.firstChild);
      userInfo = strong;
    }
  }

  if (!eventCell || !tshirtCell || !notesCell || !nameCell || !emailCell || !submitButton || !confirmation || !userInfo) {
    console.warn("Missing one or more expected RSVP elements.");
    return;
  }

  // Load CONTEXT data
  function waitForContext(retries = 10) {
    if (typeof CONTEXT !== "undefined" && CONTEXT.accountDisplayName && CONTEXT.accountEmail) {
      console.log("Loaded CONTEXT:", CONTEXT);
      nameCell.innerText = CONTEXT.accountDisplayName;
      emailCell.innerText = CONTEXT.accountEmail;
      userInfo.innerText = "You are logged in as " + CONTEXT.accountDisplayName + " (" + CONTEXT.accountEmail + "). Your RSVP will be recorded with this information.";
    } else if (retries > 0) {
      console.log("Waiting for CONTEXT...");
      setTimeout(() => waitForContext(retries - 1), 300);
    } else {
      userInfo.innerText = "Could not detect account information. Please ensure you are logged in.";
    }
  }

  waitForContext();

  // Simulated editable cells
  function makeCellEditable(cell, placeholderText) {
    if (!cell) return;

    if (!cell.innerText.trim()) {
      cell.innerText = placeholderText;
    }

    cell.addEventListener("click", function () {
      if (cell.querySelector("input")) return;

      const existingText = cell.innerText.trim();
      const input = document.createElement("input");
      input.type = "text";
      input.value = existingText === placeholderText ? "" : existingText;
      input.style.width = "100%";
      input.style.boxSizing = "border-box";
      input.style.fontSize = "inherit";
      input.style.border = "1px solid #ccc";
      input.style.padding = "4px";

      cell.innerHTML = "";
      cell.appendChild(input);
      input.focus();

      function finalize() {
        const newValue = input.value.trim();
        cell.innerText = newValue || placeholderText;
      }

      input.addEventListener("blur", finalize);
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          input.blur();
        }
      });
    });
  }

  makeCellEditable(eventCell, "Click here and type");
  makeCellEditable(tshirtCell, "Click here and type");
  makeCellEditable(notesCell, "Click here and type");

  // Form submission
  submitButton.addEventListener("click", function (e) {
    e.preventDefault();

    const formObject = {
      event: eventCell.innerText.trim(),
      tshirt: tshirtCell.innerText.trim(),
      notes: notesCell.innerText.trim(),
      accountDisplayName: nameCell.innerText.trim(),
      accountEmail: emailCell.innerText.trim()
    };

    console.log("RSVP Submission:", formObject);

    confirmation.style.display = "inline";
    submitButton.style.display = "none";

    [eventCell, tshirtCell, notesCell].forEach(cell => {
      cell.style.opacity = 0.6;
    });
  });
});

// === BSC Upcoming Event Button Injection ===
// This function waits for the homepage upcoming events section and injects a styled button
// into the "Team Fiesta Gathering" event box, inside its .Actions.AnonId_actionContainer div.
BSC.addEventActionButton = function () {
  // Helper: Waits for elements to appear in the DOM
  function waitForEventSection(callback, retries = 20, delay = 300) {
    const el = document.querySelector('.CMSComponentUpcomingEvents');
    if (el) {
      callback(el);
    } else if (retries > 0) {
      setTimeout(() => waitForEventSection(callback, retries - 1, delay), delay);
    }
  }

  function injectButton() {
    document.querySelectorAll('.CMSComponentUpcomingEvents .ContentWrapper').forEach(wrapper => {
      const contentDiv = wrapper.querySelector('.Content');
      if (!contentDiv) return;

      const titleEl = contentDiv.querySelector('a.Title');
      if (!titleEl) return;

      if (/team fiesta gathering/i.test(titleEl.textContent.trim())) {
        const actionsDiv = wrapper.querySelector('.Actions.AnonId_actionContainer');
        if (!actionsDiv) return;

        // Prevent duplicate button
        if (actionsDiv.querySelector('.Button.Primary')) return;

        // Create and append the RSVP button with desired HTML and classes
        const btn = document.createElement('a');
        btn.href = 'https://forms.gle/SKD1o1vMaMSrEKqf8';
        btn.target = '_blank';
        btn.className = 'Button Primary bsc-rsvp';
        btn.innerHTML = '<icon class="pencil"></icon><span>RSVP Now</span>';
        actionsDiv.appendChild(btn);
      }
    });
  }

  // MutationObserver to detect late loading events/cards
  waitForEventSection(eventsSection => {
    const observer = new MutationObserver(() => {
      injectButton();
    });
    observer.observe(eventsSection, { childList: true, subtree: true });
    // Initial run
    injectButton();
  });
};

// ✅ Call this function on load (after DOM ready)
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", function () {
    BSC.addEventActionButton();
  });
} else {
  BSC.addEventActionButton();
}


// === BSC College Recruiting Page (Accordion + TOC, single-open behavior) ===
BSC.enableCollegeRecruitingPage = function () {
  function setOpen(acc, open) {
    var body = acc.querySelector(".bsc-cr-acc-body");
    if (!body) return;

    body.style.display = open ? "block" : "none";

    if (open) acc.classList.add("bsc-cr-open");
    else acc.classList.remove("bsc-cr-open");
  }

  function closeAll(accs) {
    for (var i = 0; i < accs.length; i++) setOpen(accs[i], false);
  }

  function findKeyFromClass(el, prefix) {
    if (!el || !el.classList) return null;
    for (var i = 0; i < el.classList.length; i++) {
      var c = el.classList[i];
      if (c.indexOf(prefix) === 0) return c.slice(prefix.length);
    }
    return null;
  }

  function init(root) {
    var accs = root.querySelectorAll(".bsc-cr-acc");

    // Accordion toggle (single-open)
    for (var i = 0; i < accs.length; i++) {
      (function (acc) {
        var head = acc.querySelector(".bsc-cr-acc-head");
        if (!head) return;

        head.addEventListener("click", function (e) {
          if (e && typeof e.preventDefault === "function") e.preventDefault();

          var shouldOpen = !acc.classList.contains("bsc-cr-open");
          closeAll(accs);
          if (shouldOpen) setOpen(acc, true);
        });
      })(accs[i]);
    }

    // Jump links (single-open + smooth scroll)
    var jumps = root.querySelectorAll(".bsc-cr-jump");
    for (var j = 0; j < jumps.length; j++) {
      jumps[j].addEventListener("click", function (e) {
        if (e && typeof e.preventDefault === "function") e.preventDefault();

        var key = findKeyFromClass(this, "bsc-cr-jump-");
        if (!key) return;

        var target = root.querySelector(".bsc-cr-acc-" + key);
        if (!target) return;

        closeAll(accs);
        setOpen(target, true);

        if (typeof target.scrollIntoView === "function") {
          try {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
          } catch (_) {
            target.scrollIntoView(true);
          }
        }
      });
    }

    // Expand / collapse all (anchors) — still supported
    var expand = root.querySelector(".bsc-cr-expand");
    var collapse = root.querySelector(".bsc-cr-collapse");

    if (expand) {
      expand.addEventListener("click", function (e) {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        for (var k = 0; k < accs.length; k++) setOpen(accs[k], true);
      });
    }

    if (collapse) {
      collapse.addEventListener("click", function (e) {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        closeAll(accs);
      });
    }
  }

  // Initialize only when the page contains the College Recruiting root container
  var root = document.querySelector(".bsc-cr");
  if (root) init(root);
};

// ✅ Run regardless of document load timing
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", function () {
    BSC.enableCollegeRecruitingPage();
  });
} else {
  BSC.enableCollegeRecruitingPage();
}

// === BSC Tryout Page (automatic upcoming-date highlighting) ===
BSC.enableTryoutDates = function () {
  function getDateKeyFromClass(element) {
    if (!element || !element.classList) return null;

    for (var i = 0; i < element.classList.length; i++) {
      var className = element.classList[i];

      if (className.indexOf("bsc-tryout-date-") === 0) {
        return className.slice("bsc-tryout-date-".length);
      }
    }

    return null;
  }

  function getPacificDateKey() {
    try {
      var formatter = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Los_Angeles",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      });

      var parts = formatter.formatToParts(new Date());
      var values = {};

      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type !== "literal") {
          values[parts[i].type] = parts[i].value;
        }
      }

      return values.year + "-" + values.month + "-" + values.day;
    } catch (error) {
      var now = new Date();
      var year = now.getFullYear();
      var month = String(now.getMonth() + 1).padStart(2, "0");
      var day = String(now.getDate()).padStart(2, "0");

      return year + "-" + month + "-" + day;
    }
  }

  var root = document.querySelector(".bsc-tryouts");

  if (!root || root.getAttribute("data-bsc-tryouts-ready") === "true") {
    return;
  }

  root.setAttribute("data-bsc-tryouts-ready", "true");

  var todayKey = getPacificDateKey();
  var grid = root.querySelector(".bsc-tryouts-date-grid");
  var fallback = root.querySelector(".bsc-tryout-no-dates");
  var cards = Array.prototype.slice.call(
    root.querySelectorAll(".bsc-tryout-date")
  );
  var upcoming = [];

  for (var i = 0; i < cards.length; i++) {
    var dateKey = getDateKeyFromClass(cards[i]);

    cards[i].classList.remove("bsc-tryout-next");

    if (!dateKey || dateKey < todayKey) {
      cards[i].style.display = "none";
    } else {
      cards[i].style.display = "";

      upcoming.push({
        dateKey: dateKey,
        element: cards[i]
      });
    }
  }

  upcoming.sort(function (a, b) {
    return a.dateKey.localeCompare(b.dateKey);
  });

  for (var j = 0; j < upcoming.length; j++) {
    var card = upcoming[j].element;
    var label = card.querySelector(".bsc-tryout-card-label");

    if (grid) {
      grid.appendChild(card);
    }

    if (j === 0) {
      card.classList.add("bsc-tryout-next");

      if (label) {
        label.textContent = "Next tryout";
      }
    } else if (label) {
      label.textContent = "Upcoming tryout";
    }
  }

  if (grid) {
    grid.style.display = upcoming.length ? "grid" : "none";
  }

  if (fallback) {
    fallback.style.display = upcoming.length ? "none" : "block";
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", BSC.enableTryoutDates);
} else {
  BSC.enableTryoutDates();
}


// === BSC Special Practice Schedules (automatic display dates) ===
BSC.enableSpecialScheduleExpiration = function () {
  if (BSC.specialScheduleExpirationReady) return;
  if (!document.querySelector(".bsc-special-schedule")) return;

  BSC.specialScheduleExpirationReady = true;

  var formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });

  function updateSchedules() {
    var date = {};

    formatter.formatToParts(new Date()).forEach(function (part) {
      date[part.type] = part.value;
    });

    var today = date.year + "-" + date.month + "-" + date.day;

    document.querySelectorAll(".bsc-special-schedule").forEach(function (schedule) {
      var startDate = "";
      var endDate = "";

      Array.from(schedule.classList).forEach(function (className) {
        if (/^bsc-schedule-from-\d{4}-\d{2}-\d{2}$/.test(className)) {
          startDate = className.slice("bsc-schedule-from-".length);
        }

        if (/^bsc-schedule-through-\d{4}-\d{2}-\d{2}$/.test(className)) {
          endDate = className.slice("bsc-schedule-through-".length);
        }
      });

      var outsideWindow =
        (startDate !== "" && today < startDate) ||
        (endDate !== "" && today > endDate);

      schedule.classList.toggle("bsc-schedule-outside-window", outsideWindow);
    });
  }

  updateSchedules();
  window.setInterval(updateSchedules, 60000);

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) updateSchedules();
  });
};

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    BSC.enableSpecialScheduleExpiration
  );
} else {
  BSC.enableSpecialScheduleExpiration();
}

// === BSC Event Schedule (automatic upcoming event cards) ===
BSC.enableUpcomingEventCards = function () {
  var root = document.querySelector(".fall-schedule-page");
  if (!root || root.dataset.upcomingEventsReady) return;

  var grid = root.querySelector(".schedule-callouts");
  if (!grid) return;

  root.dataset.upcomingEventsReady = "true";

  var months = [
    "january", "february", "march", "april",
    "may", "june", "july", "august",
    "september", "october", "november", "december"
  ];

  var seasonYear = Number(
    root.querySelector("h1").textContent.match(/\d{4}/)[0]
  );

  var formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });

  function dateKey(year, month, day) {
    return year + "-" +
      String(month + 1).padStart(2, "0") + "-" +
      String(day).padStart(2, "0");
  }

  function parseDateRange(text, year) {
    var match = text.trim().match(
      /^([a-z]+)\s+(\d+)(?:st|nd|rd|th)?(?:\s*[-–—]\s*(?:([a-z]+)\s+)?(\d+)(?:st|nd|rd|th)?)?$/i
    );

    if (!match) return null;

    var startMonth = months.indexOf(match[1].toLowerCase());
    var endMonth = match[3]
      ? months.indexOf(match[3].toLowerCase())
      : startMonth;

    if (startMonth < 0 || endMonth < 0) return null;

    var endYear = year + (endMonth < startMonth ? 1 : 0);

    return {
      start: dateKey(year, startMonth, Number(match[2])),
      end: dateKey(endYear, endMonth, Number(match[4] || match[2]))
    };
  }

  function updateEvents() {
    var parts = {};

    formatter.formatToParts(new Date()).forEach(function (part) {
      parts[part.type] = part.value;
    });

    var today = parts.year + "-" + parts.month + "-" + parts.day;
    var events = [];

    root.querySelectorAll(".schedule-month").forEach(function (month) {
      var heading = month.querySelector(".month-heading");
      var yearMatch = heading.textContent.match(/\d{4}/);
      var year = yearMatch ? Number(yearMatch[0]) : seasonYear;

      month.querySelectorAll(".fall-schedule-table tbody tr")
        .forEach(function (row) {
          var cells = row.querySelectorAll("td");
          if (cells.length < 3) return;

          var dates = parseDateRange(cells[0].textContent, year);

          if (dates && dates.end >= today) {
            events.push({
              start: dates.start,
              date: cells[0].textContent.trim(),
              name: cells[1].textContent.trim(),
              location: cells[2].textContent.trim()
            });
          }
        });
    });

    events.sort(function (a, b) {
      return a.start.localeCompare(b.start);
    });

    grid.textContent = "";

    events.slice(0, 3).forEach(function (event) {
      var card = document.createElement("div");
      card.className = "schedule-callout";

      var date = document.createElement("span");
      date.className = "callout-date";
      date.textContent = event.date;

      var name = document.createElement("strong");
      name.textContent = event.name;

      var location = document.createElement("span");
      location.textContent = event.location;

      card.append(date, name, location);
      grid.appendChild(card);
    });

    grid.style.display = events.length ? "" : "none";
  }

  updateEvents();
  window.setInterval(updateEvents, 60000);
};

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    BSC.enableUpcomingEventCards
  );
} else {
  BSC.enableUpcomingEventCards();
}

// === BSC Event Schedule (collapsible past months) ===
BSC.enableScheduleMonthCollapse = function () {
  var root = document.querySelector(".fall-schedule-page");
  if (!root || root.dataset.monthCollapseReady) return;

  root.dataset.monthCollapseReady = "true";

  var months = [
    "january", "february", "march", "april",
    "may", "june", "july", "august",
    "september", "october", "november", "december"
  ];

  var seasonYear = Number(
    root.querySelector("h1").textContent.match(/\d{4}/)[0]
  );

  var parts = {};

  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit"
  }).formatToParts(new Date()).forEach(function (part) {
    parts[part.type] = part.value;
  });

  var currentMonth = Number(parts.year) * 12 + Number(parts.month) - 1;

  root.querySelectorAll(".schedule-month").forEach(function (section) {
    var heading = section.querySelector(".month-heading");
    var table = section.querySelector(".table-scroll");

    if (!heading || !table) return;

    var label = heading.textContent.trim();
    var month = months.indexOf(label.split(/\s+/)[0].toLowerCase());
    var yearMatch = label.match(/\d{4}/);
    var year = yearMatch ? Number(yearMatch[0]) : seasonYear;

    if (month < 0) return;

    var collapsed = year * 12 + month < currentMonth;

    var indicator = document.createElement("span");
    heading.appendChild(indicator);

    heading.setAttribute("role", "button");
    heading.setAttribute("tabindex", "0");
    heading.style.cursor = "pointer";

    function update() {
      table.style.display = collapsed ? "none" : "";
      indicator.className = "month-toggle-label";
      indicator.textContent = collapsed ? " (expand)" : " (collapse)";
      heading.setAttribute("aria-expanded", String(!collapsed));
    }

    function toggle() {
      collapsed = !collapsed;
      update();
    }

    heading.addEventListener("click", toggle);

    heading.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle();
      }
    });

    update();
  });
};

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    BSC.enableScheduleMonthCollapse
  );
} else {
  BSC.enableScheduleMonthCollapse();
}
