/**
 * This file handles logic with no dependencies.
 */

//------------------------------ DATA BELOW ------------------------------//

const flowchartBody = document.getElementById("flowchartBody");

export const courseRegex = /^[A-Z]{4}-[0-9]{1,3}H?$/;

//------------------------------ FUNCTIONS BELOW ------------------------------//

/**
 * Gets the numbers of years of school currently being listed.
 * 
 * @returns the current academic year count.
 */
export function getAcademicYearCount() {
    return parseInt(flowchartBody.children[flowchartBody.children.length - 2].id.split("-")[1], 10);
}
