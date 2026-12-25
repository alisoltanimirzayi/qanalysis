(() => {
  const deck = document.getElementById("deck");
  const profiles = globalThis.clusterProfiles;
  const contact = globalThis.waveComparisonContact;
  const percent = new Intl.NumberFormat("fa-IR", { style: "percent", maximumFractionDigits: 2 });
  const number = new Intl.NumberFormat("fa-IR");
  const waves = [
    { id: 3, name: "موج سوم", clusters: 4 },
    { id: 4, name: "موج چهارم", clusters: 3 },
    { id: 5, name: "موج پنجم", clusters: 2 },
  ];
  // Wave 5 stores seven responses in each profile, in a different order from waves 3 and 4.
  const contactOptions = [
    { label: "تلویزیون", key: "television", profileIndex: 2, wave5Label: "تلویزیون یا رادیو" },
    { label: "موبایل و برنامه‌ها", key: "mobileApps", profileIndex: 1 },
    { label: "کتاب قرآن شخصی", key: "printedQuran", profileIndex: 0, wave5Label: "قرآن کاغذی" },
    { label: "مسجد و نماز جماعت", key: "mosque", profileIndex: 4, wave5Label: "مدرسه، مسجد و هیئت" },
    { label: "بدون ارتباط با قرآن", key: "noContact", profileIndex: 5 },
  ];
  const topics = [
    {
      title: "ترکیب جمعیتی",
      features: [
        { id: "gender", label: "جنسیت", categories: ["مرد", "زن"] },
        { id: "age", label: "گروه سنی", categories: ["زیر ۲۵ سال", "۲۵ سال و بیشتر"] },
        { id: "residence", label: "محل سکونت", categories: ["مرکز استان", "شهر غیرمرکز استان", "روستا"] },
        { id: "education", label: "تحصیلات", categories: ["بی‌سواد", "دیپلم و زیر دیپلم", "دانشگاهی یا حوزوی"] },
        { id: "marital", label: "وضعیت تأهل", categories: ["مجرد", "متأهل"] },
        { id: "activity", label: "وضعیت فعالیت", categories: ["شاغل", "بیکار", "خانه‌دار", "سایر وضعیت‌ها"] },
      ],
    },
    {
      title: "رفتارهای قرآنی",
      features: [
        { id: "gatherings", label: "سابقه‌ی حضور در محافل قرآنی", categories: ["سابقه‌ی حضور دارند", "سابقه‌ی حضور ندارند"] },
      ],
    },
    {
      title: "مسیرهای رسانه‌ای و ارتباط با برنامه‌ها",
      features: [
        {
          id: "contact",
          label: "راه‌های ارتباط با قرآن",
          categories: contactOptions.map(option => option.label),
        },
        { id: "watchingMode", label: "شیوه‌ی تماشای محفل", categories: ["اتفاقی از تلویزیون", "چند قسمت", "همه‌ی قسمت‌ها", "بخش‌هایی در شبکه‌های اجتماعی"] },
        { id: "mahfelAwareness", label: "آشنایی با محفل", categories: ["آشنا", "ناآشنا"] },
        { id: "watch", label: "تماشای محفل", categories: ["تماشا کرده‌اند", "تماشا نکرده‌اند"] },
        { id: "campaign", label: "آشنایی با پویش زندگی با آیه‌ها", categories: ["آشنا", "ناآشنا"] },
        { id: "contest", label: "شرکت در مسابقات پویش زندگی با آیه‌ها", categories: ["شرکت کرده‌اند", "شرکت نکرده‌اند"] },
      ],
    },
  ];

  function chartValue(id, wave, cluster, category) {
    const profile = profiles[`${wave}-${cluster}`];
    if (id === "contact") {
      const { key, profileIndex } = contactOptions[category];
      return wave === 5 ? profile.quranContact[profileIndex] : contact[wave][key][cluster - 1];
    }
    const value = profile[id]?.[category];
    // In the viewing-mode comparison, blank responses for non-viewers mean zero.
    return id === "watchingMode" && value == null && profile.watch[0] === 0 ? 0 : value;
  }

  function chartRow(feature, wave, cluster, category) {
    const value = chartValue(feature.id, wave, cluster, category);
    const mark = Number.isFinite(value)
      ? `<span class="wave-bar-fill" aria-hidden="true"></span><bdi class="wave-bar-value">${percent.format(value / 100)}</bdi>`
      : '<span class="wave-bar-missing" dir="rtl">فاقد داده</span>';
    return `<li class="wave-bar-row${cluster === 1 ? " wave-bar-low" : ""}">
      <span class="wave-bar-cluster" dir="rtl">خوشه‌ی ${number.format(cluster)}</span>
      <div class="wave-bar-track"${Number.isFinite(value) ? ` style="--value: ${value}%"` : ""}>${mark}</div>
    </li>`;
  }

  function renderChart(plot, feature, category) {
    const wave5Label = feature.id === "contact" && contactOptions[category].wave5Label;
    plot.innerHTML = waves.map(wave => `
      <div class="wave-plot-group" role="group" aria-labelledby="${plot.id}-${wave.id}">
        <h3 id="${plot.id}-${wave.id}">${wave.name}${wave.id === 5 && wave5Label ? `<br><small>${wave5Label}</small>` : ""}</h3>
        <ul class="wave-plot-rows" role="list">
          ${Array.from({ length: wave.clusters }, (_, index) => chartRow(feature, wave.id, index + 1, category)).join("")}
        </ul>
      </div>`).join("");
  }

  const chapter = document.createElement("section");
  chapter.className = "slide chapter-slide wave-chapter";
  chapter.id = "chapter-wave-comparison";
  chapter.dataset.slide = "";
  chapter.setAttribute("aria-labelledby", "wave-comparison-title");
  chapter.innerHTML = `<div class="chapter-copy"><h2 id="wave-comparison-title">مقایسه تطبیقی ویژگی‌های خوشه‌ها در موج‌های مختلف</h2></div>`;
  deck.append(chapter);

  const ticks = [0, 25, 50, 75, 100].map(value =>
    `<bdi style="--tick: ${value}%">${percent.format(value / 100)}</bdi>`).join("");

  for (const topic of topics) {
    for (const feature of topic.features) {
      const slide = document.createElement("section");
      slide.className = "slide finding wave-slide";
      slide.id = `wave-comparison-${feature.id}`;
      slide.dataset.slide = "";
      const titleId = `${slide.id}-title`;
      slide.setAttribute("aria-labelledby", titleId);
      slide.innerHTML = `
        <header class="finding-header">
          <p class="section-label">${topic.title}</p>
          <h2 id="${titleId}">${feature.label}</h2>
        </header>
        <fieldset class="wave-categories">
          <legend class="wave-visually-hidden">دسته‌ی پاسخ</legend>
          ${feature.categories.map((category, index) => `<label>
            <input class="wave-visually-hidden" type="radio" name="${slide.id}" value="${index}"${index === 0 ? " checked" : ""}>
            <span>${category}</span>
          </label>`).join("")}
        </fieldset>
        <figure class="wave-chart" aria-labelledby="${titleId}">
          <div class="wave-plot" id="${slide.id}-plot"></div>
          <div class="wave-percent-axis" dir="ltr" aria-hidden="true">
            <div class="wave-axis-ticks">${ticks}</div>
          </div>
        </figure>`;
      const plot = slide.querySelector(".wave-plot");
      slide.querySelector(".wave-categories").addEventListener("change", event => {
        renderChart(plot, feature, Number(event.target.value));
      });
      renderChart(plot, feature, 0);
      deck.append(slide);
    }
  }
})();
