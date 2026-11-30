(() => {
  const body = document.body;
  const menuButton = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector("[data-site-nav]");
  const currentPage = body.dataset.page;

  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === currentPage) {
      link.setAttribute("aria-current", "page");
    }
  });

  const closeMenu = () => {
    if (!menuButton || !nav) return;
    body.classList.remove("menu-open");
    menuButton.setAttribute("aria-expanded", "false");
  };

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const nextState = !body.classList.contains("menu-open");
      body.classList.toggle("menu-open", nextState);
      menuButton.setAttribute("aria-expanded", String(nextState));
    });

    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 920) closeMenu();
    });
  }

  const copyToClipboard = async (value) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await Promise.race([
          navigator.clipboard.writeText(value),
          new Promise((_, reject) => {
            window.setTimeout(() => reject(new Error("Clipboard request timed out")), 700);
          }),
        ]);
        return;
      } catch (error) {
        // Some embedded browsers expose the Clipboard API but never resolve it.
        // Fall through to the synchronous compatibility path below.
      }
    }

    const helper = document.createElement("textarea");
    helper.value = value;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const copied = document.execCommand("copy");
    helper.remove();
    if (!copied) throw new Error("Copy command was not accepted");
  };

  document.querySelectorAll("[data-copy-text]").forEach((button) => {
    const defaultLabel = button.textContent.trim();
    let resetTimer;

    button.addEventListener("click", async () => {
      window.clearTimeout(resetTimer);
      try {
        await copyToClipboard(button.dataset.copyText);
        button.dataset.copyState = "success";
        button.textContent = "已复制";
      } catch (error) {
        button.dataset.copyState = "error";
        button.textContent = "请手动复制";
      }

      resetTimer = window.setTimeout(() => {
        delete button.dataset.copyState;
        button.textContent = defaultLabel;
      }, 2200);
    });
  });

  const revealItems = [...document.querySelectorAll("[data-reveal]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 只有动画确实可用时才隐藏元素；否则保持默认可见，避免空白区块。
  if (!reducedMotion && "IntersectionObserver" in window && revealItems.length) {
    body.classList.add("js-reveal");
    const observer = new IntersectionObserver(
      (entries, revealObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.13 },
    );
    revealItems.forEach((item) => observer.observe(item));

    // 兜底：极端情况下（页面在后台、观察器未触发）定时显示全部内容。
    window.setTimeout(() => {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    }, 2500);
  }
})();
