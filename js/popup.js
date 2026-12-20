/**
 * This file handles all logic for the course popup, including its database call.
 */

//------------------------------ DATA BELOW ------------------------------//

const courseCreationPopup = document.getElementById("courseCreationPopup");
const courseCreationPopupXButton = document.getElementById("courseCreationPopupXButton");

const courseDetailPopup = document.getElementById("courseDetailPopup");
const courseDetailPopupXButton = document.getElementById("courseDetailPopupXButton");
const courseDetailPopupTitle = document.getElementById("courseDetailPopupTitle");
const courseDetailPopupDescription = document.getElementById("courseDetailPopupDescription");
const courseDetailPopupPrerequisites = document.getElementById("courseDetailPopupPrerequisites");
const courseDetailPopupOffered = document.getElementById("courseDetailPopupOfferedContent");
const courseDetailPopupContact = document.getElementById("courseDetailPopupContactContent");

export const courseRegex = /^[A-Z]{4}-[0-9]{1,3}H?$/;
let courseInformationCache = {}     // A mapping of courses to their database information

//------------------------------ EVENT LISTENERS BELOW ------------------------------//

courseCreationPopupXButton.addEventListener("click", () => hideCoursePopup(courseCreationPopup));
courseDetailPopupXButton.addEventListener("click", () => hideCoursePopup(courseDetailPopup));

//------------------------------ FUNCTIONS BELOW ------------------------------//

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

/**
 * Displays the course creation popup.
 */
export function displayCourseCreationPopup() {
    revealCoursePopup(courseCreationPopup);
}

/**
 * Queries the database for course information and displays its popup.
 * 
 * @param {*} target - the courseDiv event target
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
            if (!currentInputValue || !courseRegex.test(currentInputValue)) {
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
                if (!currentInputValue || !courseRegex.test(currentInputValue)) {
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
