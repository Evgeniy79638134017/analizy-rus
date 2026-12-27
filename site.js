"use strict";

const searchForm = document.querySelector("#find-form");
if (searchForm) {
  const input = document.querySelector("#find-input");
  const controls = document.querySelector("#catalog-controls");
  const buttons = [...controls.querySelectorAll("button")];
  const status = document.querySelector("#catalog-status");
  const clear = document.querySelector("#clear-search");
  const heading = document.querySelector("#catalog-title");
  const sections = [...document.querySelectorAll(".catalog-grid section")];
  const stopWords = new Set(["а", "в", "во", "для", "до", "из", "и", "как", "ли", "на", "о", "по", "после", "с", "со", "у", "что", "это"]);
  const normalize = (text) => text.toLowerCase().replaceAll("ё", "е").match(/[a-zа-я\d]+/g) ?? [];
  const entries = sections.map((section) => ({
    section,
    items: [...section.querySelectorAll("li")].map((item) => ({
      item,
      words: normalize(item.textContent + " " + item.dataset.keywords),
    })),
  }));
  let filter = "all";
  let query = "";

  function render() {
    const tokens = normalize(query).filter((word) => !stopWords.has(word));
    const isFiltered = filter !== "all" || Boolean(query);
    let count = 0;
    for (const { section, items } of entries) {
      for (const { item, words } of items) {
        const exact = tokens.every((token) => words.some((word) => word === token ||
          (token.length >= 4 && word.startsWith(token.slice(0, Math.max(4, token.length - 2))))));
        item.hidden = (filter !== "all" && filter !== section.id) || !exact ||
          (Boolean(query) && tokens.length === 0);
        count += Number(!item.hidden);
      }
      section.hidden = items.every(({ item }) => item.hidden);
    }
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(filter === button.dataset.filter));
    }
    status.hidden = !isFiltered;
    status.textContent = count ? `Найдено материалов: ${count}` :
      "Пока ничего не нашлось. Попробуйте «ОАК», «ферритин» или «PDF».";
    clear.hidden = !isFiltered;
  }

  controls.hidden = false;
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    query = input.value.trim();
    filter = "all";
    render();
    heading.focus();
    heading.scrollIntoView({ block: "start" });
  });
  for (const button of buttons) {
    button.addEventListener("click", () => {
      filter = button.dataset.filter;
      render();
    });
  }
  function reset() {
    filter = "all";
    query = "";
    input.value = "";
    render();
  }
  clear.addEventListener("click", () => {
    reset();
    buttons[0].focus();
  });
  window.addEventListener("hashchange", () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.closest(".catalog-grid")) {
      reset();
      target.scrollIntoView({ block: "start" });
    }
  });
}

