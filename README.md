# Flowchart Maker

This website (https://flowchartmaker.cs.house) provides interactive flowcharts for every GCCIS degree pathway at RIT.
Students can organize courses by semester, customize their schedules, and save or reload their progress.

If you would like to contribute to Flowchart Maker, click the "Contributing" tab next to the README on GitHub or [click here to go to CONTRIBUTING.md](CONTRIBUTING.md). 

Table of Contents:
* [Features](#features)
* [How Does the Website Work](#how-does-the-website-work)
* [Current Templates Available](#current-templates-available)
* [Abbreviations](#abbreviations)
* [Technologies Used](#technologies-used)

## Features
- Interactive drag-and-drop course planning
- Degree templates for all GCCIS pathways
- Download and upload flowcharts
- Customizable electives and course options
- Transfer credit support
- Dynamic year management
- Popup course information
- Automatic local saving

## How Does the Website Work?

Each flowchart represents a specific GCCIS pathway that one can pursue while at RIT. Each of the provided [templates](#current-templates-available) is set up with all of the required [courses (classes and co-ops)](#course-types) needed to complete the degree.

Users can choose a template from the [available templates](#current-templates-available) along with the academic year to get the desired version. Once selected, they can move the course squares around to match the semesters in which the classes were taken. Then, they can fill in any of the empty course slots or set any of the dropdown courses with classes they have taken. Once satisfied, the flowchart can be saved into the user's file system. Finally, when wanting to view or edit the flowchart again, the user can upload it back to the website.

The website also automatically keeps track of the changes made to your flowchart in local storage. If the user accidentally refreshes the page, the most recent flowchart will automatically repopulate. If the user happens to choose a different template, this action would change the flowchart in local storage.

Additionally, users can left-click on a course to view more information about it, including its...
- Full Name
- Credits
- Description
- Prerequisites
- Typically Offered
- Contact Hours

If users right-click on course, they will be met with a popup where they can decide to delete the course or not. One thing to note is that the right-click may not work on all devices, such as an iPhone.

### Flowchart Format

Each flowchart is divided into sections by year. Each year has 3 blocks inside of it that represent the Fall, Spring, and Summer semesters. Each semester block can hold any number of [classes](#classes) and [co-ops](#co-ops). Additionally, a hidden transfer section can be revealed, which exists as its own standalone section with a single block inside. This can be used to allocate the classes that were completed upon transferring credits, such as AP classes or classes from other colleges.

### Buttons and Dropdowns
1. **Select Year** - A dropdown to dictate the academic year version for any chosen template flowchart
2. **Choose Template** - A dropdown with all [available templates](#current-templates-available) that will load prebuilt flowcharts
3. **Upload** - A button that allows you to upload a downloaded JSON flowchart from your device
4. **Download** - A button that downloads the current flowchart to your device as a JSON or PDF file
5. **Clear** - A button that wipes the current flowchart visually while keeping it in local storage, reverting the view back to its default state
6. **Add Course** - A button that displays a course creation popup, allowing you to customize a new course and add it to the end of the template.
7. **Add Year** - A button that adds a year section below the lowest year section
8. **Remove Year** - A button that removes the lowest year section, deleting all data inside of it
9. **Show Transfer** - A button that shows the transfer section
10. **Hide Transfer** - A button that hides the transfer section, saving all data inside of it
11. **Show Checkboxes** - A button that shows the course checkboxes
12. **Hide Checkboxes** - A button that hides the course checkboxes

### Course Types

#### Classes
- **Class Required** - A defined course that must be taken
- **Class Input** - An undefined course slot for which you must pick one course to fill that typically falls into some category
- **Class Option Mix** - A group of defined courses for which you must pick one from
    - **Hyper Option** - Each option may have associated courses that are only visible/required when said option is selected.
- **Class Option Attribute** - A group of defined courses for which you must pick one from which all fall under the same label
    - **Exotic Option** - Each option may be linked to other options with the same exotic id, where changing the selected option in one adjust the other or hides it if selected index is out of bounds.

#### Co-ops
- **Co-op Required** - A cooperative education/internship block that encompasses an entire semester
- **Co-op Option** - A group of courses that qualify as possible co-ops, including co-ops themselves and other pathway specified options

## Current Templates Available

### Artificial Intelligence (AI)
- Artificial Intelligence BS (2026-2027)

### Computing Exploration (COMPEX)
- Computing Exploration (2025-2026, 2026-2027)

### Computing and Information Technology (CIT)
- Computing and Information Technology BS (2025-2026, 2026-2027)

### Computer Science (CS)
- Computer Science BS (2025-2026, 2026-2027)
- Computer Science BS/MS (2025-2026, 2026-2027)
- Computer Science/Cybersecurity BS/MS (2025-2026, 2026-2027)
- Computer Science/Data Science BS/MS (2026-2027)
- Computer Science/Software Engineering BS/MS (2025-2026, 2026-2027)

### Cybersecurity (CSEC)
- Cybersecurity BS (2025-2026, 2026-2027)
- Cybersecurity BS/MS (2025-2026, 2026-2027)
- Cybersecurity/Science, Technology, and Public Policy BS/MS (2025-2026, 2026-2027)

### Game Design and Development (GDD)
- Game Design and Development BS (2025-2026, 2026-2027)
- Game Design and Development BS/MS (2025-2026, 2026-2027)

### Human-Centered Computing (HCC)
- Human-Centered Computing BS (2025-2026, 2026-2027)

### Humanities, Computing, and Design (HCD)
- Humanities, Computing, and Design BS (2025-2026, 2026-2027)

### New Media Interactive Development (NMID)
- New Media Interactive Development BS (2025-2026, 2026-2027)

### Software Engineering (SE)
- Software Engineering BS (2025-2026, 2026-2027)
- Software Engineering BS/MS (2025-2026, 2026-2027)
- Software Engineering/Computer Science BS/MS (2025-2026, 2026-2027)
- Software Engineering/Cybersecurity BS/MS (2025-2026, 2026-2027)

## Abbreviations 

### Pathway Abbreviations

- **AI** – Artificial Intelligence
- **COMPEX** – Computing Exploration
- **CIT** – Computing and Information Technology
- **CS** – Computer Science
- **CSEC** – Cybersecurity
- **DSCI** - Data Science
- **GDD** – Game Design and Development
- **HCC** – Human-Centered Computing
- **HCD** – Humanities, Computing, and Design
- **NMID** – New Media Interactive Development
- **SE** – Software Engineering
- **STPP** - Science, Technology, and Public Policy

### Degree Abbreviations

- **BS** - Bachelor of Science
- **MS** - Master of Science

### Other Abbreviations

- **CSH** - [Computer Science House](https://csh.rit.edu/)
- **Co-op** - Cooperative Education
- **GCCIS** - [Golisano College of Computing and Information Sciences](https://www.rit.edu/computing/)
- **RIT** - [Rochester Institute of Technology](https://www.rit.edu/)
- **WSGI** - Web Server Gateway Interface

## Technologies Used

### Application/Hosting
- [Nginx](https://nginx.org/en/) - HTTP web server and reverse proxy
- [Docker](https://www.docker.com/) - Container platform used to build and run website containers
- [OpenShift (OKD)](https://okd.io/) - Kubernetes-based container platform used to deploy and manage the website. Hosted by [CSH](https://csh.rit.edu/)

### Frontend
- HyperText Markup Language (HTML) - Markup language used to structure the website
- Cascading Style Sheets (CSS) - Style sheet language used to style and format the website
- JavaScript (JS) - Programming language used to provide website functionality
- [SortableJS](https://sortablejs.github.io/Sortable/) - JavaScript library used to enable drag-and-drop course block reordering

### Backend
- [Python](https://www.python.org/) - Programming language used to implement the backend
- [Gunicorn](https://gunicorn.org/) - WSGI HTTP server used to serve the Flask backend behind Nginx
- [Flask](https://flask.palletsprojects.com/en/stable/) - Python web application framework used for backend request handling

### Database
- [MariaDB](https://mariadb.org/) - Relational database used to store course information. Hosted by [CSH](https://csh.rit.edu/)
