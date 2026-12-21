/**
 * This file handles logic for the course creation and detail popups.
 */

//------------------------------ IMPORTS BELOW ------------------------------//

import * as match from "/js/match.js";
import * as single from "/js/single.js";

//------------------------------ DATA BELOW ------------------------------//

const flowchartBody = document.getElementById("flowchartBody");

const courseCreationPopup = document.getElementById("courseCreationPopup");
const courseCreationPopupXButton = document.getElementById("courseCreationPopupXButton");
const courseCreationPopupTypeSelect = document.getElementById("courseCreationPopupTypeSelect");
const courseCreationPopupAttributeSelect = document.getElementById("courseCreationPopupAttributeSelect");
const courseCreationPopupCodeInput = document.getElementById("courseCreationPopupCodeInput");
const courseCreationPopupNameInput = document.getElementById("courseCreationPopupNameInput");
const courseCreationPopupConfirmButton = document.getElementById("courseCreationPopupConfirmButton");

const courseDetailPopup = document.getElementById("courseDetailPopup");
const courseDetailPopupXButton = document.getElementById("courseDetailPopupXButton");
const courseDetailPopupTitle = document.getElementById("courseDetailPopupTitle");
const courseDetailPopupDescription = document.getElementById("courseDetailPopupDescription");
const courseDetailPopupPrerequisites = document.getElementById("courseDetailPopupPrerequisites");
const courseDetailPopupOffered = document.getElementById("courseDetailPopupOfferedContent");
const courseDetailPopupContact = document.getElementById("courseDetailPopupContactContent");

let courseInformationCache = {}     // A mapping of courses to their database information

let setLocalFlowchartDefaultCallback = null;

//------------------------------ EVENT LISTENERS BELOW ------------------------------//

courseCreationPopupXButton.addEventListener("click", () => hideCoursePopup(courseCreationPopup));
courseDetailPopupXButton.addEventListener("click", () => hideCoursePopup(courseDetailPopup));
courseCreationPopupTypeSelect.addEventListener("change", (event) => updateCourseCreationPopupOnType(event.target.value));
courseCreationPopupConfirmButton.addEventListener("click", createCourseFromPopup);

//------------------------------ FUNCTIONS BELOW (PART 0) ------------------------------//

/**
 * Sets the function used to save the current flowchart to local storage.
 * 
 * @param {Function} callback - the function that saves the flowchart locally.
 */
export function saveLocalFlowchartDefaultCallback(callback) {
    setLocalFlowchartDefaultCallback = callback;
}

//------------------------------ FUNCTIONS BELOW (PART 1) ------------------------------//

/**
 * Hides the given course popup.
 * The popup is either the 'Creation' or 'Detail' popup.
 * 
 * @param {*} popup - the course popup HTML div element.
 */
function hideCoursePopup(popup) {
    popup.classList.remove("reveal");
    popup.classList.add("hide");
    popup.dataset.courseDiscipline = "";
    popup.dataset.courseNumber = "";

    // Hides the element from the DOM view without blocking animation
    // "once: true" deletes the event listener
    popup.addEventListener("animationend", () => { 
        popup.style.display = "none";
        popup.classList.remove("hide");
    }, { once: true });
}

/**
 * Hides the given course popup, with no animation.
 * The popup is either the 'Creation' or 'Detail' popup.
 * 
 * @param {*} popup - the course popup HTML div element.
 */
function hideCoursePopupQuick(popup) {
    popup.classList.remove("reveal");
    popup.dataset.courseDiscipline = "";
    popup.dataset.courseNumber = ""; 
    popup.style.display = "none";
}

/**
 * Hides both course popups, with no animation.
 */
export function hideCoursePopupsQuick() {
    hideCoursePopupQuick(courseCreationPopup);
    hideCoursePopupQuick(courseDetailPopup);
}

/**
 * Reveals the given course popup.
 * The popup is either the 'Creation' or 'Detail' popup.
 * 
 * @param {*} popup - the course popup HTML div element.
 */
function revealCoursePopup(popup) {
    popup.style.display = "flex";
    popup.classList.remove("hide");
    popup.classList.add("reveal");
}

//------------------------------ FUNCTIONS BELOW (PART 2) ------------------------------//

/**
 * Removes the ability to interact with an element.
 * 
 * @param {*} element - the HTML element to block.
 */
function blockDisableElement(element) {
    element.disabled = true;
    element.style.opacity = "0.5";
}

/**
 * Adds the ability to interact with an element.
 * 
 * @param {*} element - the HTML element to unblock.
 */
function unblockDisableElement(element) {
    element.disabled = false;
    element.style.opacity = "";
}

/**
 * Blocks or unblocks certain elements based on which course type is selected.
 * 
 * @param {string} courseType - the value of the selected course type.
 */
function updateCourseCreationPopupOnType(courseType) {
    switch (courseType) {
        case "co-op-required": {
            blockDisableElement(courseCreationPopupAttributeSelect);
            unblockDisableElement(courseCreationPopupCodeInput);
            unblockDisableElement(courseCreationPopupNameInput);
            break;
        }
        case "class-required": {
            blockDisableElement(courseCreationPopupAttributeSelect);
            unblockDisableElement(courseCreationPopupCodeInput);
            unblockDisableElement(courseCreationPopupNameInput);
            break;
        }
        case "class-input": {
            unblockDisableElement(courseCreationPopupAttributeSelect);
            unblockDisableElement(courseCreationPopupCodeInput);
            blockDisableElement(courseCreationPopupNameInput);
            break;
        }
    }
}

//------------------------------ FUNCTIONS BELOW (PART 3) ------------------------------//

/**
 * Displays the course creation popup.
 */
export function displayCourseCreationPopup() {
    blockDisableElement(courseCreationPopupAttributeSelect);
    unblockDisableElement(courseCreationPopupCodeInput);
    unblockDisableElement(courseCreationPopupNameInput);
    revealCoursePopup(courseCreationPopup);
}

/**
 * Creates a new course and adds it to the end of the flowchart based on the creation popup if possible.
 */
function createCourseFromPopup() {
    // Create course div
    const courseDiv = document.createElement("div");

    // Get all possible data
    const courseType = courseCreationPopupTypeSelect.value;
    const courseAttribute = courseCreationPopupAttributeSelect.value;
    const courseCode = courseCreationPopupCodeInput.value.trim();
    const courseDiscipline = courseCode.split("-")[0] ?? "";
    const courseNumber = Number(courseCode.split("-")[1]) ?? null;
    const courseName = courseCreationPopupNameInput.value.trim();

    // Save all possible data
    courseDiv.dataset.courseType = courseType;
    courseDiv.dataset.courseAttribute = courseAttribute;
    courseDiv.dataset.courseDiscipline = courseDiscipline;
    courseDiv.dataset.courseNumber = courseNumber;
    courseDiv.dataset.courseName = courseName;

    // Add everything to the course div
    switch (courseType) {
        case "co-op-required": {
            if (!courseCode) {
                alert("Course code must be included to create a 'Required Co-op Course'. Format must be in ABCD-123 or ABCD-123H!");
                return;
            }
            courseDiv.className = "co-op";
            courseDiv.textContent = `${courseName} (${courseDiscipline}-${courseNumber})`;
            break;
        }
        case "class-required": {
            if (!courseCode) {
                alert("Course code must be included to create a 'Required Co-op Course'. Format must be in ABCD-123 or ABCD-123H!");
                return;
            }
            courseDiv.className = "class";
            courseDiv.textContent = `${courseDiscipline}-${courseNumber}\n\n${courseName}`
            courseDiv.style.borderColor = match.getDisciplineColor(courseDiscipline);
            break;
        }
        case "class-input": {
            courseDiv.className = "class";

            // Creates the label to go above the input
            const label = document.createElement("label");
            label.textContent = courseAttribute;

            // Creates the class input
            const input = Object.assign(document.createElement("input"), {
                type: "text",
                placeholder: "ABCD-123",
                pattern: "[A-Z]{4}-[0-9]{1,3}H?",
                minLength: 6,
                maxLength: 9
            });

            // Ensures any letters given are uppercase
            input.addEventListener("input", () => input.value = input.value.toUpperCase());

            // Ensures valid characters are entered in the input
            input.addEventListener("keypress", (event) => {
                const preInputLength = input.value.length;
                const key = event.key.toUpperCase(); // Converts letters to uppercase for the check only
                const condition1 = preInputLength < 4 && !/[A-Z]/.test(key);                        // Characters 1-4
                const condition2 = preInputLength == 4 && key != "-";                               // Character 5
                const condition3 = preInputLength > 4 && preInputLength < 8 && !/[0-9]/.test(key);  // Characters 6-8
                const condition4 = preInputLength == 8 && key != "H";                               // Character 9 (Optional)
                const condition5 = preInputLength == 9;                                             // Extra
                if (condition1 || condition2 || condition3 || condition4 || condition5) event.preventDefault();
            });
            
            // Ensures a valid string is saved
            input.addEventListener("blur", (event) => {
                const currentValue = event.target.value;
                if (currentValue && !single.courseRegex.test(currentValue)) {
                    alert("Format must be in ABCD-123, ABCD-123H, or blank!");
                    setTimeout(() => input.focus(), 0); // Prevents alert loop
                } else {
                    // Saves the current flowchart to local storage
                    setLocalFlowchartDefaultCallback();
                }
            });

            // Sets the current class if possible
            if (single.courseRegex.test(courseCode)) input.value = courseCode;

            // Sets the border color and adds the label and input to the course div
            courseDiv.style.borderColor = match.getAttributeColor(courseAttribute);
            courseDiv.append(label);
            courseDiv.append(input);
            break;
        }
    }

    // Adds a checkbox to mark if a class has been taken yet
    const checkbox = Object.assign(document.createElement("input"), {
        type: "checkbox",
        name: "courseCheckbox",
        checked: false
    });
    courseDiv.append(checkbox); // Must come after text content assignment

    // Saves the current flowchart to local storage on change
    checkbox.addEventListener("change", () => setLocalFlowchartDefaultCallback());

    // Adds an event listener to display the class information pop-up
    courseDiv.addEventListener("click", (event) => displayCourseDetailPopup(event.target));

    // Adds an event listener to remove a course
    courseDiv.addEventListener('contextmenu', function(event) {
        event.preventDefault();
        const remove = confirm("Are you absolutely sure you want to delete this course? This action cannot be undone!");
        if (remove) {
            courseDiv.remove();
            setLocalFlowchartDefaultCallback();
        }
    });

    // Adds the new course div to the end of the flowchart
    addCourseFromPopupToFlowchart(courseDiv);

    // Saves the current flowchart to local storage
    setLocalFlowchartDefaultCallback();

    // Hide the course creation popup
    hideCoursePopupQuick(courseCreationPopup);

    // Resets the data in the fields
    courseCreationPopupTypeSelect.selectedIndex = 0;
    courseCreationPopupAttributeSelect.selectedIndex = 0;
    courseCreationPopupCodeInput.value = "";
    courseCreationPopupNameInput.value = "";
}

/**
 * Adds the course div to the end of the flowchart.
 * 
 * @param {*} courseDiv - the HTML course div element.
 */
function addCourseFromPopupToFlowchart(courseDiv) {
    const academicYearCount = single.getAcademicYearCount();
    if (academicYearCount == 0) {
        const semesterDiv = document.getElementById("transfer");
        semesterDiv.append(courseDiv)
    } else {
        const semesterDiv = document.getElementById(`summer-${academicYearCount}`);
        semesterDiv.append(courseDiv);
    }
}

//------------------------------ FUNCTIONS BELOW (PART 4) ------------------------------//

/**
 * Queries the database for course information and displays its popup.
 * 
 * @param {*} target - the courseDiv event target.
 */
export function displayCourseDetailPopup(target) {
    const tagName = target.tagName;
    if (tagName == "INPUT" || tagName == "OPTION" || tagName == "SELECT") return;

    if (tagName == "LABEL") target = target.parentElement;
    const courseDataset = target.dataset;
    const courseChildren = target.children;
    const courseType = courseDataset.courseType;
    let courseDiscipline = courseDataset.courseDiscipline;
    let courseNumber = courseDataset.courseNumber;
    let courseColor = getComputedStyle(target).borderColor ?? "var(--text-color)";

    // Gets the correct course discipline and number. Required classes need no extra logic.
    switch (courseType) {
        case "co-op-option": {
            const courseSelectedDataset = courseChildren[0].selectedOptions[0].dataset;
            courseDiscipline = courseSelectedDataset.optionDiscipline;
            courseNumber = courseSelectedDataset.optionNumber;
            break;
        }
        case "class-input": {
            const currentInputValue = courseChildren[1].value;
            if (!currentInputValue || !single.courseRegex.test(currentInputValue)) {
                alert("Cannot find course information. Format must be in ABCD-123, ABCD-123H, or blank!");
                return;
            }
            const courseValues = currentInputValue.trim().split("-");
            courseDiscipline = courseValues[0];
            courseNumber = courseValues[1];
            break;
        }
        case "class-option-mix": {
            const courseSelected = courseChildren[0].selectedOptions[0];
            const courseSelectedValue = courseSelected.value;
            const courseSelectedDataset = courseSelected.dataset;

            if (courseSelectedValue) {
                courseDiscipline = courseSelectedDataset.optionDiscipline;
                courseNumber = courseSelectedDataset.optionNumber;
            } else {
                const currentInputValue = courseChildren[2].value;
                if (!currentInputValue || !single.courseRegex.test(currentInputValue)) {
                    alert("Cannot find course information. Format must be in ABCD-123, ABCD-123H, or blank!");
                    return;
                }
                const courseValues = currentInputValue.trim().split("-");
                courseDiscipline = courseValues[0];
                courseNumber = courseValues[1];
            }
            break;
        }
        case "class-option-attribute": {
            const courseSelectedDataset = courseChildren[1].selectedOptions[0].dataset;
            courseDiscipline = courseSelectedDataset.optionDiscipline;
            courseNumber = courseSelectedDataset.optionNumber;
            break;
        }
    }

    // Check if the current course is currently displayed. Hide it if it is
    const datasetDiscipline = courseDetailPopup.dataset?.courseDiscipline;
    const datasetNumber = courseDetailPopup.dataset?.courseNumber;
    if (datasetDiscipline === courseDiscipline && datasetNumber === courseNumber) {
        hideCoursePopup(courseDetailPopup);
        return;
    }
    courseDetailPopup.dataset.courseDiscipline = courseDiscipline;
    courseDetailPopup.dataset.courseNumber = courseNumber;

    // Check if the user already asked for the course
    const courseKey = `${courseDiscipline}-${courseNumber}`;
    if (Object.hasOwn(courseInformationCache, courseKey)) {
        const popupInformation = courseInformationCache[courseKey];
        courseDetailPopup.style.borderColor = popupInformation.borderColor;
        courseDetailPopupTitle.textContent = popupInformation.title;
        courseDetailPopupDescription.textContent = popupInformation.description;
        courseDetailPopupPrerequisites.textContent = popupInformation.prerequisites;
        courseDetailPopupOffered.textContent = popupInformation.typically_offered;
        courseDetailPopupContact.textContent = popupInformation.contact_hours;
        revealCoursePopup(courseDetailPopup);
        return;
    }

    // Gets the course information from the database and updates the popup.
    getCourseDatabaseInformation(courseDiscipline, courseNumber).then(courseDBInfo => {
        if (!courseDBInfo) {
            alert(`Cannot find information on course ${courseDiscipline}-${courseNumber}!`);
            return;
        }
        courseDetailPopup.style.borderColor = courseColor;
        const courseCreditString = courseDBInfo.credits == 1 ? "Credit" : "Credits";
        courseDetailPopupTitle.textContent = `${courseDBInfo.code}-${courseDBInfo.course} ${courseDBInfo.title} (${courseDBInfo.credits} ${courseCreditString})`;
        courseDetailPopupDescription.textContent = courseDBInfo.description.replace(/\u001A/g, "'");              // Handles character issue in database dump.
        courseDetailPopupPrerequisites.textContent = courseDBInfo.prerequisites.replace(/\u001A/g, "'") ?? "";    // Handles character issue in database dump.
        courseDetailPopupOffered.textContent = courseDBInfo.typically_offered ?? "";
        courseDetailPopupContact.textContent = courseDBInfo.contact_hours ?? "";
        courseInformationCache[courseKey] = {
            borderColor: courseColor,
            title: courseDetailPopupTitle.textContent,
            description: courseDetailPopupDescription.textContent,
            prerequisites: courseDetailPopupPrerequisites.textContent,
            typically_offered: courseDetailPopupOffered.textContent,
            contact_hours: courseDetailPopupContact.textContent
        }
        revealCoursePopup(courseDetailPopup);
    });
}

/**
 * Gets the most recent course information for the selected course.
 * 
 * @param {string} discipline - the course discipline. Ex: ABCD.
 * @param {string} number - the course number. Ex: 999.
 * @returns the course's information if successful; otherwise, null.
 */
async function getCourseDatabaseInformation(discipline, number) {
    const url = new URL("/api/course", window.location.origin);
    url.search = new URLSearchParams({ discipline: discipline, number: number });
    try {
        const response = await fetch(url);
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        return result;
    } catch (error) {
        console.error(`[ERROR] getCourseDatabaseInformation(): ${error.message}!`);
        return null;
    }
}
