/**
 * This file handles base logic that can be triggered by the toolbar buttons and dropdowns.
 */

//------------------------------ IMPORTS BELOW ------------------------------//

import * as load from "/js/load.js";
import * as match from "/js/match.js";
import * as popup from "/js/popup.js";
import * as single from "/js/single.js";

//------------------------------ DATA BELOW ------------------------------//

const defaultTitle = "GCCIS Flowcharts";

let transferSection = false;    // Whether or not the transfer section is visible

const pageTitle = document.getElementById("pageTitle");
const templateSelect = document.getElementById("templateSelect");
const themeToggleButton = document.getElementById("themeToggleButton");
const themeToggleIcon = document.getElementById("themeToggleIcon");
const systemDarkMode = window.matchMedia("(prefers-color-scheme: dark)");
const yearSelect = document.getElementById("yearSelect");
const fileInput = document.getElementById("fileInput");
const uploadFlowchartButton = document.getElementById("uploadFlowchartButton");
const downloadFlowchartButton = document.getElementById("downloadFlowchartButton");
const downloadFlowchartOptions = document.getElementById("downloadFlowchartOptions");
const downloadJSONButton = document.getElementById("downloadJSONButton");
const downloadPDFButton = document.getElementById("downloadPDFButton");
const clearFlowchartButton = document.getElementById("clearFlowchartButton");
const addCourseButton = document.getElementById("addCourseButton");
const pushYearButton = document.getElementById("pushYearButton");
const popYearButton = document.getElementById("popYearButton");
const showTransferButton = document.getElementById("showTransferButton");
const hideTransferButton = document.getElementById("hideTransferButton");
const showCheckboxesButton = document.getElementById("showCheckboxesButton");
const hideCheckboxesButton = document.getElementById("hideCheckboxesButton");

const flowchartBody = document.getElementById("flowchartBody");
const transferDiv = document.getElementById("transfer");
const transferYearDiv = document.getElementById("year-0");
const transferDividerDiv = document.getElementById("year-divider-0");
const flowchartNotesTitle = document.getElementById("flowchartNotesTitle");
const flowchartNotesList = document.getElementById("flowchartNotesList");
const allCheckboxes = document.getElementsByName("courseCheckbox");


//------------------------------ EVENT LISTENERS BELOW ------------------------------//

themeToggleButton.addEventListener("click", toggleTheme);
systemDarkMode.addEventListener("change", updateThemeIcon);
yearSelect.addEventListener("change", (event) => updateTemplateFlowcharts(event.target.value));
templateSelect.addEventListener("change", (event) => getTemplateFlowchart(event.target.value));
fileInput.addEventListener("change", (event) => processUploadedFile(event.target.files[0]));
uploadFlowchartButton.addEventListener("click", () => fileInput.click());
downloadFlowchartButton.addEventListener("click", displayDownloadDropdownSwap)
downloadJSONButton.addEventListener("click", downloadFlowchartJSON);
downloadPDFButton.addEventListener("click", downloadFlowchartPDF);
clearFlowchartButton.addEventListener("click", () => clearFlowchart(defaultTitle, true, true));
addCourseButton.addEventListener("click", popup.displayCourseCreationPopup)
pushYearButton.addEventListener("click", pushYear);
popYearButton.addEventListener("click", popYear);
showTransferButton.addEventListener("click", showTransferSection);
hideTransferButton.addEventListener("click", hideTransferSection);
showCheckboxesButton.addEventListener("click", showCheckboxes);
hideCheckboxesButton.addEventListener("click", hideCheckboxes);

//------------------------------ INITIALIZATION BELOW ------------------------------//

load.makeSortable(transferDiv);

// Shows the icon for the current theme
updateThemeIcon();

// Fill the template dropdown with flowcharts from the current year
updateTemplateFlowcharts(yearSelect.value);

// Loads a pre-saved flowchart if it exists
displayLocalFlowchart();

// Adds the necessary event listeners to the add course popup
load.bindCourseInput(document.getElementById("courseCreationPopupCodeInput"), false);

//------------------------------ FUNCTIONS BELOW ------------------------------//

/**
 * Gets the current theme. The system theme is used until the first swap.
 * 
 * @returns {string} "dark" or "light".
 */
function getTheme() {
    return document.documentElement.style.colorScheme || (systemDarkMode.matches ? "dark" : "light");
}

/**
 * Shows a sun in dark mode and a moon in light mode.
 */
function updateThemeIcon() {
    themeToggleIcon.className = `fa-solid ${getTheme() === "dark" ? "fa-sun" : "fa-moon"}`;
}

/**
 * Swaps between dark and light mode and saves the choice.
 */
function toggleTheme() {
    const theme = getTheme() === "dark" ? "light" : "dark";
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem("theme", theme);
    updateThemeIcon();
}

/**
 * Displays the local flowchart and its filename if they exists.
 */
function displayLocalFlowchart() {
    const [filename, flowchart] = load.getLocalFlowchart();
    if (filename && flowchart) {
        load.setUploadedFilename(filename);
        generateFlowchartFromObject(filename, flowchart, true, false);
    }
}

/**
 * Updates the "Choose Template" dropdown with the templates from the selected year.
 * 
 * @param {string} year - the selected year to view templates form.
 */
async function updateTemplateFlowcharts(year) {
    templateSelect.innerHTML = "";     // Clears the dropdown options

    // Adds back the empty option
    const emptyOption = Object.assign(document.createElement("option"), {
        textContent: "Choose Template",
        value: "",
    });
    templateSelect.append(emptyOption);

    // Gets the template file names
    const response = await fetch(`/json/templates/${year}/`);
    const result = await response.json();
    const filenames = result.map(file => file.name);

    // Creates all outGroups and options
    const outGroups = {};
    filenames.forEach(filename => {
        const filenameContent = filename.split("_");    // pathway_degree_...
        const [formattedPathway, formattedGroup] = match.getDisplayPathwayAndGroup(filenameContent[0]);
        if (formattedPathway == null || formattedGroup == null) return;
        const formattedDegree = filenameContent[0] === "compex" ? "" : (filenameContent[1] === "bs" ? "BS" : "BS/MS");

        const option = Object.assign(document.createElement("option"), {
            textContent: `${formattedPathway} ${formattedDegree}`.toUpperCase(),
            value: filename
        });

        if (!Object.hasOwn(outGroups, formattedGroup)) {
            const outGroup = document.createElement("optgroup");
            outGroup.label = formattedGroup;
            outGroups[formattedGroup] = outGroup;
        }
        outGroups[formattedGroup].append(option);
    });

    // Adds all outGroups to the dropdown
    templateSelect.append(...Object.values(outGroups));
}

/**
 * Uploads a flowchart using a preset template.
 * 
 * @param {string} filename - the template flowchart filename.
 */
async function getTemplateFlowchart(filename) {
    if (!filename) { pageTitle.textContent = defaultTitle; return; };
    const year = yearSelect.value;
    const template  = (await import(`/json/templates/${year}/${filename}`, { with: { type: "json" } })).default;
    const filenameFormatted = filename.replace(/\.json$/i, "");
    generateFlowchartFromObject(filenameFormatted, template, false, true);
}

/**
 * Processes the uploaded flowchart file.
 * 
 * @param {*} file - the given flowchart file object.
 */
async function processUploadedFile(file) {
    const filenameFormatted = file.name.replace(/\.json$/i, "");
    load.setUploadedFilename(filenameFormatted);
    const fileText = await file.text();
    const fileData = JSON.parse(fileText);
    generateFlowchartFromObject(filenameFormatted, fileData, true, false);
    fileInput.value = ""; // Makes sure the same file can be uploaded in a row
}

/**
 * Updates and populates the body given the json flowchart object and filename.
 * Adds a Transfer section for transfer classes.
 * Adds years, each of which have 3 semesters that may or many not contain courses.
 * 
 * @param {string} - the flowchart filename
 * @param {*} object - the flowchart object with transfer, year, semester, and course information.
 * @param {boolean} resetChoose - whether to reset the "Choose Template".
 * @param {boolean} resetUpload - whether to reset the uploaded filename.
 */
function generateFlowchartFromObject(filename, object, resetChoose, resetUpload) {
    // Check JSON file formatting
    if (!object || typeof object != "object" || Array.isArray(object)
        || typeof object.title !== "string" ||  !Array.isArray(object.transfer) 
        || !Array.isArray(object.college) || !Array.isArray(object.notes)) {
        alert("The given JSON file does not meet the required formatting!");
        pageTitle.textContent = defaultTitle;
        return;
    }

    // Saves the current flowchart to local storage
    load.setLocalFlowchart(filename, object);

    // Generates the flowchart
    clearFlowchart(object.title, resetChoose, resetUpload);     // Removes the previous flowchart
    fillFlowchartTransferYear(object.transfer);                 // Handles all transfer classes
    load.fillFlowchartYears(object.college);                    // Handles all other semesters and their classes
    fillFlowchartNotes(object.notes);                           // Handles the flowchart notes
    hideCheckboxesButton.style.display == "none" ? hideCheckboxes() : showCheckboxes();

    // Makes sure only the hyper classes linked to a selected option are shown
    load.initializeHyper()

    // Makes sure exotic option classes are set properly
    load.initializeExotic()
}

/**
 * Adds courses divs to the transfer div.
 * 
 * @param {*} transferInfo - The object containing the transfer course objects.
 */
function fillFlowchartTransferYear(transferInfo) {
    transferInfo.forEach(courseInfo => {
        const courseDiv = load.createCourse(courseInfo);
        transferDiv.append(courseDiv);
    });
    if (transferInfo.length > 0) showTransferSection();
}

/**
 * Adds the notes to the flowchart notes section.
 * 
 * @param {*} notesInfo - the flowchart notes array.
 */
function fillFlowchartNotes(notesInfo) {
    if (notesInfo.length == 0) {
        const noteItem = document.createElement("li");
        noteItem.innerHTML = "This flowchart has no saved notes. Edit this note to add your own.";
        flowchartNotesList.append(noteItem);
    } else {
        notesInfo.forEach(note => {
            const noteItem = document.createElement("li");
            noteItem.innerHTML = note;
            flowchartNotesList.append(noteItem);
        });
    }
}

/**
 * Displays the download dropdown if hidden and vice-versa.
 */
function displayDownloadDropdownSwap() {
    if (getComputedStyle(downloadFlowchartOptions).display === "none") {
        downloadFlowchartOptions.style.display = "block";
    } else {
        downloadFlowchartOptions.style.display = "none";
    }
}

/**
 * Converts the current flowchart into a JSON file and downloads it onto your computer.
 */
function downloadFlowchartJSON() {
    // Creates the JSON object and converts it into the necessary format
    const json = load.generateObjectFromFlowchart()
    const jsonString = JSON.stringify(json);
    const jsonBlob = new Blob([jsonString], { type: "application/json" });
    const jsonObjectUrl = URL.createObjectURL(jsonBlob);

    // Gets and sets the flowchart filename
    const jsonFilename = load.getCurrentFlowchartFilename();
    const jsonFilenameFormatted = `${jsonFilename}.json`;

    // Saves the current flowchart to local storage
    load.setLocalFlowchart(jsonFilename, json);

    // Saves the flowchart onto your computer
    const anchor = document.createElement("a");
    anchor.href = jsonObjectUrl;
    anchor.download = jsonFilenameFormatted;
    anchor.click();
    URL.revokeObjectURL(jsonObjectUrl);

    // Closes the download dropdown
    downloadFlowchartOptions.style.display = "none";
}

/**
 * Converts the current flowchart into a PDF file and downloads it onto your computer.
 */
function downloadFlowchartPDF() {
    // Inform the user of the limitations
    alert("The print dialog will open. To download your flowchart as a PDF, select 'Save as PDF' as the destination and then click 'Save'.");

    // Creates the PDF and saves the flowchart onto your computer
    document.title = `${load.getCurrentFlowchartFilename()}.pdf`;
    window.print();
    document.title = "Flowchart Maker"

    // Closes the download dropdown
    downloadFlowchartOptions.style.display = "none";
}

/**
 * Removes all courses and resets information back to the website default.
 * 
 * @param {string} title - the title to display at the top of the website.
 * @param {boolean} resetChoose - whether to reset the "Choose Template".
 * @param {boolean} resetUpload - whether to reset the uploaded filename.
 */
function clearFlowchart(title, resetChoose, resetUpload) {
    // Updates the title at the top of the page
    pageTitle.textContent = title;

    // Displays or hides the "Flowchart Notes" section and removes its text content
    if (resetChoose && resetUpload) {
        flowchartNotesTitle.style.display = "none";
        flowchartNotesList.style.display = "none";
    } else {
        flowchartNotesTitle.style.display = "block";
        flowchartNotesList.style.display = "block";
    }
    flowchartNotesList.textContent = "";

    // Resets the "Choose Template" selector to the 1st option
    if (resetChoose) templateSelect.selectedIndex = 0;

    // Resets the uploaded filename
    if (resetUpload) load.setUploadedFilename(null);

    // Hides the course popups
    popup.hideCoursePopupsQuick();

    // Closes the download dropdown
    downloadFlowchartOptions.style.display = "none";

    // Hides the "Transfer" section and removes its courses
    hideTransferSection();
    transferDiv.replaceChildren();

    // Removes all years, semesters, and courses, and resets the academic year count
    const academicYearCount = single.getAcademicYearCount();
    for (let i = 1; i <= academicYearCount; i++) {
        document.getElementById(`year-${i}`).remove();
        document.getElementById(`year-divider-${i}`).remove();
    }
}

/**
 * Adds a new year div to the end of the body.
 */
function pushYear() {
    const academicYearCount = single.getAcademicYearCount();
    const newYearCount = academicYearCount + 1;

    const yearDiv = document.createElement("div");
    yearDiv.id = `year-${newYearCount}`;
    yearDiv.className = "year";

    const yearTextDiv = document.createElement("div");
    yearTextDiv.id = `year-text-${newYearCount}`
    yearTextDiv.className = "year-text";
    yearTextDiv.textContent = newYearCount <= 100 ? `${single.years[newYearCount - 1]} Year` : `#${newYearCount} Year`;
    yearDiv.append(yearTextDiv);

    const yearBlockDiv = document.createElement("div");
    yearBlockDiv.id = `year-block-${newYearCount}`
    yearBlockDiv.className = "year-block";
    yearDiv.append(yearBlockDiv);

    single.semesters.forEach(term => {
        const semesterDiv = document.createElement("div");
        semesterDiv.id = `${term}-${newYearCount}`;
        semesterDiv.className = "semester";
        semesterDiv.dataset.term = term;
        load.makeSortable(semesterDiv);
        yearBlockDiv.append(semesterDiv);
    });
    flowchartBody.append(yearDiv);

    const yearDividerDiv = document.createElement("div");
    yearDividerDiv.id = `year-divider-${newYearCount}`
    yearDividerDiv.className = "year-divider";
    flowchartBody.append(yearDividerDiv);

    // Saves the current flowchart to local storage.
    load.setLocalFlowchartDefault();
}

/**
 * Removes the year div at the end of the body.
 */
function popYear() {
    const academicYearCount = single.getAcademicYearCount();
    if (academicYearCount == 0) return;
    const yearDiv = document.getElementById(`year-${academicYearCount}`);
    const yearDividerDiv = document.getElementById(`year-divider-${academicYearCount}`);
    if (yearIsEmpty(yearDiv)) {
        yearDiv.remove();
        yearDividerDiv.remove();

        // Saves the current flowchart to local storage.
        load.setLocalFlowchartDefault();
    } else {
        alert("The lowest year is not empty. Remove all courses before deleting it!");
    }
}

/**
 * Checks if the given year div has any courses inside of it.
 * 
 * @param {*} yearDiv - the given year div.
 * @returns true if there are no courses in any of the year semesters, false otherwise.
 */
function yearIsEmpty(yearDiv) {
    const semesterDivs = yearDiv.children[1].children; // yearDiv => yearBlockDiv
    return (semesterDivs[0].children.length == 0 && 
        semesterDivs[1].children.length == 0 && 
        semesterDivs[2].children.length == 0);
}

/**
 * Shows the Transfer class section and shows the remove transfer button.
 */
function showTransferSection() {
    if (transferSection) return;
    transferDividerDiv.style.display = "revert";
    transferYearDiv.style.display = "flex";
    transferSection = true;
    showTransferButton.style.display = "none";
    hideTransferButton.style.display = "inline-block";
}

/**
 * Hides the Transfer class section and shows the add transfer button.
 */
function hideTransferSection() {
    if (!transferSection) return;
    transferDividerDiv.style.display = "none";
    transferYearDiv.style.display = "none";
    transferSection = false;
    showTransferButton.style.display = "inline-block";
    hideTransferButton.style.display = "none";
}

/**
 * Shows the checkboxes in the corner of courses.
 */
function showCheckboxes() {
    allCheckboxes.forEach(checkbox => checkbox.style.display = "inline-block");
    showCheckboxesButton.style.display = "none";
    hideCheckboxesButton.style.display = "inline-block";
}

/**
 * Hides the checkboxes in the corner of courses.
 */
function hideCheckboxes() {
    allCheckboxes.forEach(checkbox => checkbox.style.display = "none");
    showCheckboxesButton.style.display = "inline-block";
    hideCheckboxesButton.style.display = "none";
}
