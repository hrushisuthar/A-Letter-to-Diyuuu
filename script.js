
(() => {
  "use strict";

  const panels = [...document.querySelectorAll(".story-panel")];
  const page = document.getElementById("page");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const pageNumber = document.getElementById("pageNumber");
  const progressText = document.getElementById("progressText");
  const progressFill = document.getElementById("progressFill");
  const chapterLabel = document.getElementById("chapterLabel");
  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  const answerResult = document.getElementById("answerResult");

  const total = panels.length;

  // Nine page titles
  const labels = [
    "A LITTLE SURPRISE",
    "A LETTER FOR YOU",
    "OUR SPECIAL DAY",
    "OUR LITTLE MEMORIES",
    "WHY YOU ARE SPECIAL",
    "PROMISES FROM MY HEART",
    "JUST ONE QUESTION",
    "A WISH FOR YOU",
    "FOREVER WALI FEELING"
  ];

  const messages = [
    "A little world, made only for you. ♥",
    "Every word comes straight from my heart. 💌",
    "30 October 2026 — our favourite date. 💗",
    "Our little moments are my favourites. ✨",
    "I could write a hundred more reasons. ♥",
    "I'll keep showing you love through my actions. 🌷",
    "Hehe, I was hoping you'd say yes! 🙈",
    "May Krishna ji keep you smiling. 🦚",
    "The last page… but never the last chapter. ♥"
  ];

  let current = 0;
  let busy = false;
  let toastTimer;
  let quizAdvanceTimer = null;

  // Relationship duration counter
  // 31 October 2026, midnight (local device time)
  const togetherDate = new Date(2026, 9, 31, 0, 0, 0);

  function updateLoveDuration() {
    const now = new Date();
    let difference = Math.max(0, now - togetherDate);

    const days = Math.floor(difference / 86400000);
    difference %= 86400000;

    const hours = Math.floor(difference / 3600000);
    difference %= 3600000;

    const minutes = Math.floor(difference / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);

    const daysElement = document.getElementById("loveDays");
    const hoursElement = document.getElementById("loveHours");
    const minutesElement = document.getElementById("loveMinutes");
    const secondsElement = document.getElementById("loveSeconds");

    if (!daysElement || !hoursElement || !minutesElement || !secondsElement) {
      return;
    }

    daysElement.textContent = days;
    hoursElement.textContent = String(hours).padStart(2, "0");
    minutesElement.textContent = String(minutes).padStart(2, "0");
    secondsElement.textContent = String(seconds).padStart(2, "0");
  }

  updateLoveDuration();
  setInterval(updateLoveDuration, 1000);

  function showToast(message) {
    if (!toast || !toastText) return;

    toastText.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2900);

    burstHearts();
  }

  function updatePage(direction = "next") {
    if (busy) return;

    const old = current;
    const target = Math.max(
      0,
      Math.min(
        total - 1,
        current + (direction === "next" ? 1 : -1)
      )
    );

    if (target === old) return;

    busy = true;

    // Clone outgoing page for the book-leaf animation
    const oldPanel = panels[old];
    const leaf = oldPanel.cloneNode(true);

    leaf.removeAttribute("id");
    leaf.classList.remove("active");
    leaf.classList.add(
      "turning-leaf",
      direction === "next" ? "turning-next" : "turning-prev"
    );

    leaf.style.top = "0px";
    leaf.style.height = `${page.clientHeight}px`;
    leaf.style.width = "100%";

    leaf.setAttribute("aria-hidden", "true");
    page.appendChild(leaf);

    current = target;

    // Quiz is now page index 6
    if (old === 6 && target !== 6) {
      clearTimeout(quizAdvanceTimer);

      const yesBtn = document.getElementById("yesBtn");
      const shyBtn = document.getElementById("shyBtn");

      if (yesBtn) yesBtn.disabled = false;
      if (shyBtn) shyBtn.disabled = false;
    }

    oldPanel.classList.remove("active");
    panels[current].classList.add("active");

    const count =
      String(current + 1).padStart(2, "0") +
      " / " +
      String(total).padStart(2, "0");

    if (pageNumber) pageNumber.textContent = count;
    if (progressText) progressText.textContent = count;

    if (progressFill) {
      progressFill.style.width =
        `${((current + 1) / total) * 100}%`;
    }

    if (chapterLabel) {
      chapterLabel.textContent = labels[current] || "";
    }

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === total - 1;

    if (direction === "next") {
      showToast(messages[current] || "A page full of love. ♥");
    } else {
      showToast("Back to a page full of love. ♥");
    }

    const finish = () => {
      if (!leaf.isConnected) return;
      leaf.remove();
      busy = false;
    };

    leaf.addEventListener("animationend", finish, { once: true });

    window.setTimeout(() => {
      if (leaf.isConnected) finish();
    }, 900);
  }

  // Page navigation buttons
  document.querySelectorAll("[data-next]").forEach(button => {
    button.addEventListener("click", () => {
      updatePage("next");
    });
  });

  prevBtn.addEventListener("click", () => {
    updatePage("prev");
  });

  nextBtn.addEventListener("click", () => {
    updatePage("next");
  });

  // Quiz answer handling
  function acceptQuizAnswer(message, toastMessage) {
    if (current !== 6 || busy) return;

    clearTimeout(quizAdvanceTimer);

    answerResult.textContent =
      message + " Next page in 5 seconds… ♥";

    showToast(toastMessage);
    burstHearts(18);

    const yesBtn = document.getElementById("yesBtn");
    const shyBtn = document.getElementById("shyBtn");

    yesBtn.disabled = true;
    shyBtn.disabled = true;

    quizAdvanceTimer = window.setTimeout(() => {
      if (current === 6 && !busy) {
        updatePage("next");
      }

      yesBtn.disabled = false;
      shyBtn.disabled = false;
    }, 5000);
  }

  document.getElementById("yesBtn").addEventListener("click", () => {
    acceptQuizAnswer(
      "Yayyy! More smiles, memories and love with you.",
      "My favourite answer! Sending you a big hug. ♥"
    );
  });

  document.getElementById("shyBtn").addEventListener("click", () => {
    acceptQuizAnswer(
      "I knew ittt! You're stuck with my silly smiles now. 🙈",
      "Hehe, I knew you'd say that! 💗"
    );
  });

  // Replay from final page
  document.getElementById("replayBtn").addEventListener("click", () => {
    if (busy || current !== total - 1) return;

    clearTimeout(quizAdvanceTimer);

    const returnToStart = () => {
      if (current > 0) {
        updatePage("prev");
        window.setTimeout(returnToStart, 980);
      } else {
        if (answerResult) answerResult.textContent = "";
        showToast("Our little story, from the beginning. ♥");
      }
    };

    returnToStart();
  });

  // Floating heart animation
  function burstHearts(amount = 9) {
    const layer = document.getElementById("ambientHearts");
    if (!layer) return;

    for (let i = 0; i < amount; i++) {
      const heart = document.createElement("span");

      heart.className = "float-heart";
      heart.textContent = Math.random() > 0.25 ? "♥" : "♡";
      heart.style.left = `${Math.random() * 100}%`;
      heart.style.fontSize = `${12 + Math.random() * 19}px`;
      heart.style.setProperty("--dur", `${5 + Math.random() * 4}s`);
      heart.style.animationDelay = `${Math.random() * 0.7}s`;

      layer.appendChild(heart);

      heart.addEventListener("animationend", () => {
        heart.remove();
      }, { once: true });
    }
  }

  // Continuous floating hearts
  setInterval(() => {
    if (document.hidden) return;

    const layer = document.getElementById("ambientHearts");
    if (!layer) return;

    const heart = document.createElement("span");

    heart.className = "float-heart";
    heart.textContent = Math.random() > 0.3 ? "❤️" : "♡";
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${10 + Math.random() * 13}px`;
    heart.style.setProperty("--dur", `${8 + Math.random() * 5}s`);

    layer.appendChild(heart);

    heart.addEventListener("animationend", () => {
      heart.remove();
    }, { once: true });

  }, 1250);

  // Random star field
  const stars = document.getElementById("stars");

  if (stars) {
    for (let i = 0; i < 65; i++) {
      const star = document.createElement("i");

      star.className = "star-dot";
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.animationDelay = `${Math.random() * 3}s`;
      star.style.animationDuration = `${1.8 + Math.random() * 2.4}s`;

      stars.appendChild(star);
    }
  }

  // Swipe support for phones
  let touchStartX = 0;

  page.addEventListener("touchstart", event => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  page.addEventListener("touchend", event => {
    const delta =
      event.changedTouches[0].clientX - touchStartX;

    if (Math.abs(delta) > 65) {
      updatePage(delta < 0 ? "next" : "prev");
    }
  }, { passive: true });

  // Keyboard navigation
  document.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") {
      updatePage("next");
    }

    if (event.key === "ArrowLeft") {
      updatePage("prev");
    }
  });

})();
