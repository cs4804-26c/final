Final Project - Interactive Data Visualization  
===

This project shows visualizations for trends in T20 Cricket. Have scores increased in recent years?
Has the number of boundaries changed by year? Was run rate impacted in different stages of an innings?
These visualizations aim to answer these questions.
Additionally, the user should be able to explore each match together. Worm charts, which show the
progression of both innings of the game in the same chart, are common in cricket for match visualization. 
However, there does not exist a comprehensive worm chart website for every game. This feature aims to solve
this by creating a match viewer for all T20 Men's International Matches. This can easily be extended for other
formats and leagues.

One feature that is not obvious is brushing and linking. A range can be selected on any of the line
charts by "highlighting" over them. All graphs should update with that range highlighted (orange for the line charts
and colored for the heatmap). 

Code:
The frontend is a React-Vite project with Typescript. This allows for component-based design for the different
chart types, and different pages for about, visualizations, and match explorer.
The public folder contains the processed data as well as a folder of all the raw json data used
The backend is an express server and scripts for processing data. The server mostly serves as a way to
test the implementation before deployment. The scripts create additional json files from the raw
dataset that are organzied and cleansed. This was done so that the data is easier to display in the frontend
and to avoid reprocessing data every time the application is loaded. Additionally, once the script files are
run once, the processed files can be transferred and served from the frontend public folder, mitigating
the need for a separate hosting service.

Data:
The raw json data is stored in the public folder in the frontend. Additional processed json files
are also served from the public folder. Only first innings data is utilized for graphs. Any incomplete
matches are ignored.
https://cricsheet.org/downloads/

Project Website: https://ayushk2023-datavisfinal.onrender.com/

Process Book: https://wpi0-my.sharepoint.com/:w:/g/personal/ankulkarni1_wpi_edu/IQADqGfMjvqzRIhdnc4hcuutARpdy0DokD1mZyEbN-jFMfw

Screencast video: https://wpi0-my.sharepoint.com/:v:/g/personal/ankulkarni1_wpi_edu/IQD3o1_0_BBVTar_jw9tYkwbAQccXUlpvQ8AF0VU399jF9E?nav=eyJyZWZlcnJhbEluZm8iOnsicmVmZXJyYWxBcHAiOiJPbmVEcml2ZUZvckJ1c2luZXNzIiwicmVmZXJyYWxBcHBQbGF0Zm9ybSI6IldlYiIsInJlZmVycmFsTW9kZSI6InZpZXciLCJyZWZlcnJhbFZpZXciOiJNeUZpbGVzTGlua0NvcHkifX0&e=i7cuPn

References:
1. https://cricsheet.org/downloads/
2. https://www.espncricinfo.com/series/icc-men-s-t20-world-cup-2025-26-1502138/india-vs-zimbabwe-48th-match-super-eights-group-1-1512766/match-statistics
3. https://d3-graph-gallery.com/graph/heatmap_basic.html
4. https://d3-graph-gallery.com/graph/line_basic.html
5. https://www.w3schools.com/js/js_json.asp

AI Usage: ChatGPT was used for this project for basic styling (such as aligning charts in a column and centering axis)
and for debugging an issue with the match explorer page where the two charts would not render properly spaced.
