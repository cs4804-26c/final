# CS4804 Final Project - Interactive World Linked Views
# Joel Indipiginja

# Project Structure

- Code lives in:
  - `page1.html` (Page 1 map + country selection UI + tooltip + GDP bucket legend filtering)
  - `page2.html` (Page 2 scatterplot + education bars + brushing/linking + gap ratio filtering)
  - `data/datagen.py` (data merge/cleanup + overlap checks + outputs the final CSVs)
  - `data/page1_2018.csv` (Page 1 data)
  - `data/page2_2018.csv` (Page 2 data)
  - `data/world.geojson` (world geometry w/ ISO3 codes for joining)

# Working Link

- Project Website: https://jindipiginja.github.io/final/page1
- Process Book PDF: `CS4804 Indipiginja Final Process Book.pdf`

# Concise Description + Screenshot

- This project is basically an extension of my A4 linked views idea, just at a global scale and with a two page story.
- The story is: GDP per capita is the number everyone starts with, but GDP isn’t a paycheck, and it doesn’t automatically match what a typical person in that country experiences.
- Page 1 sets that up with the GDP per capita map and then immediately shows the “typical person” numbers (median daily income/consumption, annualized median, and the gap ratio).
- Page 2 takes the countries you picked and shows how that gap shows up in outcomes by comparing poverty vs unemployment and linking it to Bachelor’s+ education.


## How To Use My Visualization

- ![screenshot](img/page1screenshot.png)

Page 1 - GDP & Country Statistics
- You build a country set here, and the map is the hook, but the tooltip is where the main story numbers live.
- Select countries either by clicking them on the map or by using the checkbox list on the left.
- Left panel has search, select all, and clear, so you don’t have to only click around the map.
- Hover a country to see the tooltip metrics:
  - GDP per capita
  - population
  - median daily income/consumption
  - annualized median
  - gap ratio (GDP per capita vs annualized median)
- Countries with no Page 1 data are neutral gray and not clickable, so the map is honest about coverage.
- GDP per capita legend is bucketed and clickable:
  - clicking a bucket filters the view by that GDP range
  - everything outside gets dimmed instead of deleted, so you still see the global context
  - this matters for the story because you can look at “similar GDP” countries and see if their median/gap numbers actually line up (a lot of the time they don’t)
- Selected Countries panel only shows what you actually selected:
  - shows “No country selected” if empty
  - scrolls so it still works when you select a lot
- Click “Show Statistics” to go to Page 2 and carry your selected countries forward.

- ![screenshot](img/page2screenshot.png)

Page 2 - Poverty, Unemployment, Education
- This page is the “so what” page. Same country set, but now you see where they land on outcomes.
- Main view is the poverty vs unemployment scatterplot:
  - X axis: poverty %
  - Y axis: unemployment %
  - each point is one selected country that has full Page 2 data
- Hover points for tooltips and click a point to pin it so it stays highlighted.
- Brush (click + drag) to grab a group:
  - brushing defines the active subset and updates the other views
  - it’s useful because you can isolate clusters/outliers and then see if education + gap ratio help explain what you’re looking at
- Gap ratio colors are bucketed and the legend is clickable:
  - point color tells you what gap range it falls into
  - clicking buckets filters by gap ratio and dims the rest
  - this is basically the Page 1 story metric turning into something you can use to explain the scatterplot
- Education view is a Bachelor’s+ bar chart:
  - one bar per country out of 100
  - includes an average bar for the active set
  - average updates when the active set changes (brush + filters)
- Linking works both ways:
  - hover/click a scatter point highlights the matching education bar
  - hover/click a bar highlights the matching scatter point
- Back button takes you back to Page 1 so you can adjust the selection and immediately see how Page 2 changes.

# Notes/Limitations

- This is a single-year snapshot (2018) because that was the best overlap year across all sources.
- Coverage depends on which countries have complete entries across GDP, median, poverty, unemployment, and education.
- Some countries can show up on Page 1 but not Page 2 if outcome data is missing, and I handle that honestly instead of silently dropping things.

- ![screenshot](img/edgecasescreenshot.png)

# ChatGPT usage

- I used AI tools for multiple aspects of this project, but not for full code generation.
- Examples include: helping me with dataset joining/cleanup decisions, overlap/year choice logic, debugging D3 selection/filter behavior, tooltip formatting, and refactoring my A4 linked view patterns to work with country-level data.

# Technical Achievements

## Brushing + linking
- Brush selection on the scatterplot updates the education bars and the active stats on Page 2.
- Clicking pins a country for comparison.
- Cross-highlighting works both ways between scatter points and education bars.

## Filters that actually help the story
- Page 1 GDP per capita buckets let you compare “similar GDP” countries without losing context.
- Page 2 gap ratio buckets let you focus on the GDP vs median gap and see how that lines up with outcomes.

## Data joining pipeline
- Standardized everything to ISO3 + year.
- Resolved poverty duplicates so there’s only one value per country-year.
- Output is page-specific CSVs so each page loads only what it needs.

## No-data handling
- Map never pretends every country is in the dataset (neutral gray + non-clickable).
- Page 2 only plots complete rows so the scatterplot stays trustworthy.

# Design Achievements

## Two page narrative
- Page 1 sets the baseline perception using GDP and challenges it using median + gap ratio.
- Page 2 answers the question by tying that gap to poverty/unemployment patterns and education.

## Legends + tooltips
- Legends aren’t just labels, they are filters.
- Tooltips + selected panels use the same story metrics so the numbers stay consistent.
