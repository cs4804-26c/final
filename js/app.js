let movies = [];
let currentQuestion = 0;
const userAnswers = {};
let tooltip;
let runtimeExtent = [60, 240];
let yearExtent = [1980, 2025];

const questions = [
  {
    key: "mood",
    text: "What kind of movie experience do you want?",
    type: "options",
    options: [
      { label: "Exciting", value: "Action" },
      { label: "Funny", value: "Comedy" },
      { label: "Emotional", value: "Drama" },
      { label: "Mind-bending", value: "Sci-Fi" },
      { label: "Scary", value: "Horror" }
    ]
  },
  {
    key: "lengthRange",
    text: "Choose your preferred runtime range",
    type: "dualSlider",
    answerMinKey: "lengthMin",
    answerMaxKey: "lengthMax",
    unit: "min",
    help: "Choose a minimum and maximum movie runtime."
  },
  {
    key: "yearRange",
    text: "Choose your preferred release year range",
    type: "dualSlider",
    answerMinKey: "yearMin",
    answerMaxKey: "yearMax",
    unit: "",
    help: "Choose a minimum and maximum release year."
  },
  {
    key: "rating",
    text: "Choose your minimum IMDb rating",
    type: "slider",
    min: 6.0,
    max: 8.5,
    step: 0.1,
    defaultValue: 7.0
  },
  {
    key: "votes",
    text: "Do you want mainstream hits or more niche picks?",
    type: "options",
    options: [
      { label: "Popular favorites", value: "high" },
      { label: "Balanced", value: "medium" },
      { label: "Hidden gems", value: "low" }
    ]
  },
  {
    key: "bonus",
    text: "What sounds most appealing right now?",
    type: "options",
    options: [
      { label: "Big spectacle", value: "Adventure" },
      { label: "Character drama", value: "Drama" },
      { label: "Mystery and puzzles", value: "Mystery" },
      { label: "Romance", value: "Romance" },
      { label: "Fast-paced fun", value: "Thriller" }
    ]
  }
];

d3.csv("data/movies_clean.csv").then(data => {
  data.forEach(d => {
    d.startYear = +d.startYear;
    d.runtimeMinutes = +d.runtimeMinutes;
    d.averageRating = +d.averageRating;
    d.numVotes = +d.numVotes;
  });

  movies = data;

  runtimeExtent = d3.extent(movies, d => d.runtimeMinutes);
  yearExtent = d3.extent(movies, d => d.startYear);

  userAnswers.lengthMin = runtimeExtent[0];
  userAnswers.lengthMax = runtimeExtent[1];
  userAnswers.yearMin = yearExtent[0];
  userAnswers.yearMax = yearExtent[1];

  setupTooltip();
  renderQuestion();
});

function setupTooltip() {
  tooltip = d3.select("body")
    .append("div")
    .attr("class", "tooltip");
}

function formatValue(value, unit = "") {
  return unit ? `${value} ${unit}` : `${value}`;
}

function renderDualSliderQuestion(q, sliderContainer) {
  sliderContainer.classList.remove("hidden");

  const isLength = q.answerMinKey === "lengthMin";
  const minBound = isLength ? runtimeExtent[0] : yearExtent[0];
  const maxBound = isLength ? runtimeExtent[1] : yearExtent[1];

  if (userAnswers[q.answerMinKey] === undefined) userAnswers[q.answerMinKey] = minBound;
  if (userAnswers[q.answerMaxKey] === undefined) userAnswers[q.answerMaxKey] = maxBound;

  sliderContainer.innerHTML = `
    <div class="dual-slider-wrap">
      <label class="dual-slider-title">${q.text}</label>
      <div id="dualSlider"></div>
      <div class="dual-slider-minmax">
        <span>${formatValue(minBound, q.unit)}</span>
        <span>${formatValue(maxBound, q.unit)}</span>
      </div>
      <div class="dual-slider-values">
        <span id="dualMinValue">${formatValue(userAnswers[q.answerMinKey], q.unit)}</span>
        <span id="dualMaxValue">${formatValue(userAnswers[q.answerMaxKey], q.unit)}</span>
      </div>
      <div class="slider-help">${q.help}</div>
    </div>
  `;

  const sliderEl = document.getElementById("dualSlider");

  noUiSlider.create(sliderEl, {
    start: [userAnswers[q.answerMinKey], userAnswers[q.answerMaxKey]],
    connect: true,
    step: 1,
    range: {
      min: minBound,
      max: maxBound
    }
  });

  const minValueEl = document.getElementById("dualMinValue");
  const maxValueEl = document.getElementById("dualMaxValue");

  sliderEl.noUiSlider.on("update", values => {
    const minVal = Math.round(Number(values[0]));
    const maxVal = Math.round(Number(values[1]));

    userAnswers[q.answerMinKey] = minVal;
    userAnswers[q.answerMaxKey] = maxVal;

    minValueEl.textContent = formatValue(minVal, q.unit);
    maxValueEl.textContent = formatValue(maxVal, q.unit);
  });
}

function renderQuestion() {
  const q = questions[currentQuestion];

  document.getElementById("questionText").textContent = q.text;
  document.getElementById("progressText").textContent =
    `Question ${currentQuestion + 1} of ${questions.length}`;
  document.getElementById("progressFill").style.width =
    `${((currentQuestion + 1) / questions.length) * 100}%`;

  const answersDiv = document.getElementById("answers");
  const sliderContainer = document.getElementById("sliderContainer");

  answersDiv.innerHTML = "";
  sliderContainer.innerHTML = "";
  answersDiv.classList.add("hidden");
  sliderContainer.classList.add("hidden");

  if (q.type === "options") {
    answersDiv.classList.remove("hidden");

    q.options.forEach(option => {
      const btn = document.createElement("button");
      btn.className = "answer-btn";
      btn.textContent = option.label;
      btn.type = "button";

      if (userAnswers[q.key] === option.value) {
        btn.classList.add("selected");
      }

      btn.addEventListener("click", () => {
        userAnswers[q.key] = option.value;
        renderQuestion();
      });

      answersDiv.appendChild(btn);
    });
  }

  if (q.type === "slider") {
    sliderContainer.classList.remove("hidden");

    const currentValue = userAnswers[q.key] ?? q.defaultValue;

    sliderContainer.innerHTML = `
      <label for="ratingSlider">Minimum acceptable rating</label>
      <div class="slider-row">
        <span>${q.min.toFixed(1)}</span>
        <input
          id="ratingSlider"
          type="range"
          min="${q.min}"
          max="${q.max}"
          step="${q.step}"
          value="${currentValue}"
        />
        <span>${q.max.toFixed(1)}</span>
        <span id="ratingValue" class="slider-value">${Number(currentValue).toFixed(1)}</span>
      </div>
      <div class="slider-help">
        Movies with ratings below this value will be filtered out.
      </div>
    `;

    const slider = document.getElementById("ratingSlider");
    const valueText = document.getElementById("ratingValue");

    function updateRatingSliderVisual() {
      const min = Number(slider.min);
      const max = Number(slider.max);
      const value = Number(slider.value);
      const percent = ((value - min) / (max - min)) * 100;
      slider.style.setProperty("--fill", `${percent}%`);
      valueText.textContent = value.toFixed(1);
      userAnswers[q.key] = value;
    }

    slider.addEventListener("input", updateRatingSliderVisual);

    if (userAnswers[q.key] === undefined) {
      userAnswers[q.key] = q.defaultValue;
      slider.value = q.defaultValue;
    }

    updateRatingSliderVisual();
  }

  if (q.type === "dualSlider") {
    renderDualSliderQuestion(q, sliderContainer);
  }

  document.getElementById("backBtn").disabled = currentQuestion === 0;
  document.getElementById("nextBtn").textContent =
    currentQuestion === questions.length - 1 ? "Get Recommendations" : "Next";
}

document.getElementById("backBtn").addEventListener("click", () => {
  if (currentQuestion > 0) {
    currentQuestion--;
    renderQuestion();
  }
});

document.getElementById("nextBtn").addEventListener("click", () => {
  const q = questions[currentQuestion];

  if (q.type === "options" && userAnswers[q.key] === undefined) {
    alert("Please choose an answer before continuing.");
    return;
  }

  if (q.type === "slider" && userAnswers[q.key] === undefined) {
    userAnswers[q.key] = q.defaultValue;
  }

  if (q.type === "dualSlider") {
    if (userAnswers[q.answerMinKey] === undefined || userAnswers[q.answerMaxKey] === undefined) {
      return;
    }
  }

  if (currentQuestion < questions.length - 1) {
    currentQuestion++;
    renderQuestion();
  } else {
    generateRecommendations();
  }
});

document.getElementById("restartBtn").addEventListener("click", restartQuiz);

function restartQuiz() {
  Object.keys(userAnswers).forEach(key => delete userAnswers[key]);

  userAnswers.lengthMin = runtimeExtent[0];
  userAnswers.lengthMax = runtimeExtent[1];
  userAnswers.yearMin = yearExtent[0];
  userAnswers.yearMax = yearExtent[1];

  currentQuestion = 0;

  document.getElementById("resultsSection").classList.add("hidden");
  document.getElementById("quizSection").classList.remove("hidden");

  document.getElementById("results").innerHTML = "";
  document.getElementById("resultsSummary").innerHTML = "";
  document.getElementById("genreChart").innerHTML = "";
  document.getElementById("scatterplot").innerHTML = "";
  document.getElementById("flowChart").innerHTML = "";

  renderQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function applyLengthFilter(data) {
  const minLen = userAnswers.lengthMin ?? runtimeExtent[0];
  const maxLen = userAnswers.lengthMax ?? runtimeExtent[1];
  return data.filter(m => m.runtimeMinutes >= minLen && m.runtimeMinutes <= maxLen);
}

function applyYearFilter(data) {
  const minYear = userAnswers.yearMin ?? yearExtent[0];
  const maxYear = userAnswers.yearMax ?? yearExtent[1];
  return data.filter(m => m.startYear >= minYear && m.startYear <= maxYear);
}

function applyVotesFilter(data, votesChoice) {
  if (votesChoice === "high") {
    return data.filter(m => m.numVotes >= 150000);
  }
  if (votesChoice === "medium") {
    return data.filter(m => m.numVotes >= 30000);
  }
  if (votesChoice === "low") {
    return data.filter(m => m.numVotes < 150000);
  }
  return data;
}

function buildFilterStages() {
  const stages = [];
  let current = [...movies];

  const votesLabelMap = {
    high: "Popularity: Popular favorites",
    medium: "Popularity: Balanced",
    low: "Popularity: Hidden gems"
  };

  stages.push({
    label: "All Movies",
    count: current.length
  });

  current = current.filter(m => m.averageRating >= userAnswers.rating);
  stages.push({
    label: `Min Rating: ${Number(userAnswers.rating).toFixed(1)}`,
    count: current.length
  });

  current = current.filter(m => m.genres.includes(userAnswers.mood));
  stages.push({
    label: `Mood: ${userAnswers.mood}`,
    count: current.length
  });

  current = applyLengthFilter(current);
  stages.push({
    label: `Length: ${userAnswers.lengthMin}-${userAnswers.lengthMax} min`,
    count: current.length
  });

  current = applyYearFilter(current);
  stages.push({
    label: `Year: ${userAnswers.yearMin}-${userAnswers.yearMax}`,
    count: current.length
  });

  current = applyVotesFilter(current, userAnswers.votes);
  stages.push({
    label: votesLabelMap[userAnswers.votes],
    count: current.length
  });

  return { stages, filtered: current };
}

function generateRecommendations() {
  const { stages, filtered } = buildFilterStages();

  let results = filtered
    .map(m => {
      let score = 0;

      if (m.genres.includes(userAnswers.mood)) score += 4;
      if (m.genres.includes(userAnswers.bonus)) score += 2;
      score += m.averageRating;

      if (userAnswers.votes === "high") {
        score += Math.min(m.numVotes / 100000, 3);
      } else if (userAnswers.votes === "low") {
        score += Math.max(0, 2 - m.numVotes / 100000);
      }

      return { ...m, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  document.getElementById("quizSection").classList.add("hidden");
  document.getElementById("resultsSection").classList.remove("hidden");

  document.getElementById("resultsSummary").innerHTML = `
    <strong>Chosen mood:</strong> ${userAnswers.mood}<br>
    <strong>Minimum IMDb rating:</strong> ${Number(userAnswers.rating).toFixed(1)}<br>
    <strong>Length preference:</strong> ${userAnswers.lengthMin}–${userAnswers.lengthMax} min<br>
    <strong>Year preference:</strong> ${userAnswers.yearMin}–${userAnswers.yearMax}<br>
    <strong>Popularity preference:</strong> ${userAnswers.votes}<br>
    <strong>Bonus preference:</strong> ${userAnswers.bonus}<br>
    <strong>Final pool after filtering:</strong> ${filtered.length.toLocaleString()} movies<br>
    <strong>Top recommendations shown:</strong> ${results.length}
  `;

  showMovies(results);
  drawGenreChart(results);
  drawScatterplot(results);
  drawFlowChart(stages);

  document.getElementById("resultsSection").scrollIntoView({ behavior: "smooth" });
}

function showMovies(movieList) {
  const container = document.getElementById("results");
  container.innerHTML = "";

  if (movieList.length === 0) {
    container.innerHTML = "<p>No movies matched these settings. Try restarting the quiz and changing your answers.</p>";
    return;
  }

  movieList.forEach(m => {
    const card = document.createElement("div");
    card.className = "movieCard";
    card.innerHTML = `
      <b>${m.primaryTitle}</b><br>
      Year: ${m.startYear}<br>
      Genres: ${m.genres}<br>
      Rating: ${m.averageRating}<br>
      Runtime: ${m.runtimeMinutes} min<br>
      Votes: ${m.numVotes.toLocaleString()}
    `;
    container.appendChild(card);
  });
}

function drawGenreChart(data) {
  d3.select("#genreChart").html("");

  const genreCounts = {};

  data.forEach(m => {
    m.genres.split(",").forEach(g => {
      genreCounts[g] = (genreCounts[g] || 0) + 1;
    });
  });

  const chartData = Object.entries(genreCounts).map(([genre, count]) => ({
    genre,
    count
  }));

  const margin = { top: 20, right: 20, bottom: 70, left: 50 };
  const width = 650 - margin.left - margin.right;
  const height = 320 - margin.top - margin.bottom;

  const svg = d3.select("#genreChart")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand()
    .domain(chartData.map(d => d.genre))
    .range([0, width])
    .padding(0.2);

  const y = d3.scaleLinear()
    .domain([0, d3.max(chartData, d => d.count)])
    .nice()
    .range([height, 0]);

  svg.selectAll("rect")
    .data(chartData)
    .enter()
    .append("rect")
    .attr("x", d => x(d.genre))
    .attr("y", d => y(d.count))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.count))
    .attr("fill", "steelblue");

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x))
    .selectAll("text")
    .attr("transform", "rotate(-30)")
    .style("text-anchor", "end");

  svg.append("g")
    .call(d3.axisLeft(y));
}

function drawScatterplot(data) {
  d3.select("#scatterplot").html("");

  if (data.length === 0) {
    d3.select("#scatterplot").append("p").text("No data to plot.");
    return;
  }

  const margin = { top: 20, right: 220, bottom: 55, left: 70 };
  const width = 980 - margin.left - margin.right;
  const height = 440 - margin.top - margin.bottom;

  const svg = d3.select("#scatterplot")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const runtimeExtentLocal = d3.extent(data, d => d.runtimeMinutes);
  const ratingExtent = d3.extent(data, d => d.averageRating);
  const votesExtent = d3.extent(data, d => d.numVotes);

  const runtimePadding = Math.max(5, (runtimeExtentLocal[1] - runtimeExtentLocal[0]) * 0.12);
  const ratingPadding = Math.max(0.15, (ratingExtent[1] - ratingExtent[0]) * 0.2);

  const x = d3.scaleLinear()
    .domain([runtimeExtentLocal[0] - runtimePadding, runtimeExtentLocal[1] + runtimePadding])
    .nice()
    .range([0, width]);

  const y = d3.scaleLinear()
    .domain([ratingExtent[0] - ratingPadding, ratingExtent[1] + ratingPadding])
    .nice()
    .range([height, 0]);

  const size = d3.scaleSqrt()
    .domain(votesExtent)
    .range([5, 14]);

  const genreList = [...new Set(data.map(d => d.genres.split(",")[0]))];
  const color = d3.scaleOrdinal()
    .domain(genreList)
    .range(d3.schemeTableau10);

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x));

  svg.append("g")
    .call(d3.axisLeft(y));

  svg.append("text")
    .attr("class", "axis-label")
    .attr("x", width / 2)
    .attr("y", height + 42)
    .attr("text-anchor", "middle")
    .text("Runtime (minutes)");

  svg.append("text")
    .attr("class", "axis-label")
    .attr("transform", "rotate(-90)")
    .attr("x", -height / 2)
    .attr("y", -48)
    .attr("text-anchor", "middle")
    .text("IMDb Rating");

  svg.selectAll("circle.movie-point")
    .data(data)
    .enter()
    .append("circle")
    .attr("class", "movie-point")
    .attr("cx", d => x(d.runtimeMinutes))
    .attr("cy", d => y(d.averageRating))
    .attr("r", d => size(d.numVotes))
    .attr("fill", d => color(d.genres.split(",")[0]))
    .attr("opacity", 0.82)
    .on("mouseover", function(event, d) {
      d3.select(this)
        .attr("stroke", "#111")
        .attr("stroke-width", 2);

      tooltip
        .style("opacity", 1)
        .html(`
          <strong>${d.primaryTitle}</strong><br>
          Year: ${d.startYear}<br>
          Rating: ${d.averageRating}<br>
          Runtime: ${d.runtimeMinutes} min<br>
          Genres: ${d.genres}<br>
          Votes: ${d.numVotes.toLocaleString()}
        `)
        .style("left", `${event.pageX + 12}px`)
        .style("top", `${event.pageY - 28}px`);
    })
    .on("mousemove", function(event) {
      tooltip
        .style("left", `${event.pageX + 12}px`)
        .style("top", `${event.pageY - 28}px`);
    })
    .on("mouseout", function() {
      d3.select(this).attr("stroke", "none");
      tooltip.style("opacity", 0);
    });

  const legendX = width + 35;
  const legend = svg.append("g")
    .attr("transform", `translate(${legendX}, 10)`);

  legend.append("text")
    .attr("class", "legend-title")
    .attr("x", 0)
    .attr("y", 0)
    .text("Genre");

  genreList.forEach((genre, i) => {
    const row = legend.append("g")
      .attr("transform", `translate(0, ${18 + i * 20})`);

    row.append("circle")
      .attr("cx", 6)
      .attr("cy", 0)
      .attr("r", 6)
      .attr("fill", color(genre));

    row.append("text")
      .attr("class", "legend-label")
      .attr("x", 18)
      .attr("y", 4)
      .text(genre);
  });

  const sizeLegendY = 30 + genreList.length * 20 + 20;
  const sizeLegend = svg.append("g")
    .attr("transform", `translate(${legendX}, ${sizeLegendY})`);

  sizeLegend.append("text")
    .attr("class", "legend-title")
    .attr("x", 0)
    .attr("y", 0)
    .text("Votes");

  const voteSamples = [
    votesExtent[0],
    Math.round((votesExtent[0] + votesExtent[1]) / 2),
    votesExtent[1]
  ];

  voteSamples.forEach((v, i) => {
    const yPos = 25 + i * 34;
    sizeLegend.append("circle")
      .attr("cx", size(v))
      .attr("cy", yPos)
      .attr("r", size(v))
      .attr("fill", "#8aa7c7")
      .attr("opacity", 0.8);

    sizeLegend.append("text")
      .attr("class", "legend-label")
      .attr("x", 35)
      .attr("y", yPos + 4)
      .text(d3.format(",")(v));
  });
}

function drawFlowChart(stages) {
  d3.select("#flowChart").html("");

  if (!stages.length) return;

  const width = 1000;
  const stepHeight = 70;
  const gap = 10;
  const topMargin = 20;
  const height = stages.length * (stepHeight + gap) + 30;

  const maxCount = d3.max(stages, d => d.count);
  const centerX = width / 2;
  const maxFunnelWidth = 700;
  const minFunnelWidth = 140;

  const svg = d3.select("#flowChart")
    .append("svg")
    .attr("width", width)
    .attr("height", height);

  const widthScale = d3.scaleLinear()
    .domain([0, maxCount])
    .range([minFunnelWidth, maxFunnelWidth]);

  const colors = d3.scaleLinear()
    .domain([0, stages.length - 1])
    .range(["#bcd2e8", "#4f86b8"]);

  for (let i = 0; i < stages.length; i++) {
    const topStage = stages[i];
    const bottomStage = stages[i + 1] || stages[i];

    const topWidth = widthScale(topStage.count);
    const bottomWidth = widthScale(bottomStage.count);

    const yTop = topMargin + i * (stepHeight + gap);
    const yBottom = yTop + stepHeight;

    const points = [
      [centerX - topWidth / 2, yTop],
      [centerX + topWidth / 2, yTop],
      [centerX + bottomWidth / 2, yBottom],
      [centerX - bottomWidth / 2, yBottom]
    ];

    svg.append("polygon")
      .attr("points", points.map(p => p.join(",")).join(" "))
      .attr("fill", colors(i))
      .attr("stroke", "white")
      .attr("stroke-width", 2);

    const labelX = centerX - topWidth / 2 + 18;
    const labelY = yTop + stepHeight / 2 - 6;

    svg.append("text")
      .attr("class", "funnel-label")
      .attr("x", labelX)
      .attr("y", labelY)
      .text(topStage.label);

    svg.append("text")
      .attr("class", "funnel-value")
      .attr("x", labelX)
      .attr("y", labelY + 20)
      .text(d3.format(",")(topStage.count));
  }
}