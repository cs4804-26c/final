function About() {
  return (
    <div className="max-w-4xl mx-auto py-10 space-y-10">

      <h1 className="text-4xl font-bold text-slate-800">
        About This Project
      </h1>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold text-slate-700">
          Project Overview
        </h2>

        <p className="text-slate-600 leading-relaxed">
          This project explores trends in T20 cricket matches using interactive
          data visualizations. The goal is to help users understand how scoring
          patterns in T20 cricket have evolved over time, including changes in
          average match scores, boundary percentages, and run rates during
          different overs of the game.
        </p>

        <p className="text-slate-600 leading-relaxed">
          The dashboard includes linked visualizations that allow users to
          explore how match scoring has changed across years and during
          different phases of an innings. Selecting a range of years on a line
          chart highlights the corresponding data across all visualizations,
          allowing users to focus on specific time periods.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold text-slate-700">
          What is Cricket?
        </h2>

        <p className="text-slate-600">
          Here is a short video explaining cricket:
        </p>

        <div className="aspect-video w-full">
          <iframe
            className="w-full h-full rounded-lg shadow"
            src="https://www.youtube.com/embed/NZGLHdcw2RM"
            title="Cricket Explanation"
            allowFullScreen
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold text-slate-700">
          The Dataset
        </h2>

        <p className="text-slate-600">
          The dataset used in this project contains ball-by-ball match
          information for over 3000 Men's T20 International Cricket matches.
        </p>

        <a
          href="https://cricsheet.org/downloads/"
          className="text-blue-600 hover:underline"
          target="_blank"
        >
          View Dataset
        </a>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold text-slate-700">
          Process Book
        </h2>

        <p className="text-slate-600">
          The process book describes the project in more detail and explains
          the design decisions made while developing the visualizations.
        </p>

        <a
          href="https://wpi0-my.sharepoint.com/:w:/g/personal/ankulkarni1_wpi_edu/IQADqGfMjvqzRIhdnc4hcuutARpdy0DokD1mZyEbN-jFMfw"
          className="text-blue-600 hover:underline"
          target="_blank"
        >
          View Process Book
        </a>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold text-slate-700">
          Project Screencast
        </h2>

        <p className="text-slate-600">
          The screencast provides a walkthrough and demonstration of the
          project.
        </p>
        <video width="700" controls>
          <source src="/DataVizFinalScreencast.mp4" type="video/mp4"></source>
          Browser not supported.
        </video>
      </section>

    </div>
  );
}

export default About;