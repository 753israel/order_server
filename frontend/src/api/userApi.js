
import SERVER_API from "./serverAddress"
// GET - תן נתונים
// POST - תוסיף נתון חדש
// PUT - קח נתון מעודכן, ודרוס אותו
// PATCH - תעדכן משהו בנתון קיים
// DELETE - מחק נתון

// API - Application Programing Interface - http הפעולות/פונקציות שאפשר להפעיל על השרת ב 
// GET http://127.0.0.1:5000/api/employees/2321

const obj = { firstName: "Avi", age: 27, isManager: true, hobbies: [], more: {} }
const json = "{\"firstName\":\"Avi\", \"age\":27, \"isManager\":true \"hobbies\":[], \"more\":{...}}"

const getEmployee = async (employeeId) => {
    const response = await fetch(`${SERVER_API}/api/employees/${employeeId}`)
    console.log(response);
    if (response.status === 200) {
        // קיבלנו תשובה תקינה
        // נמיר אותה מג׳ייסון לאובייקט
        const employee = await response.json();
        return employee;
    } else if (response.status === 400) {
        // נציג הודעה שלא נשלח מספר עובד תקין
    } else if (response.status === 404) {
        // נציג הודעה שהעובד לא נמצא
    } else if (response.status === 500) {
        // אוי / באסה
    }
}
// REST נצמדנו לעקרונות הארכיטקטורה
// REST = REpresentational State Transfer
//  employee
//http://www.server.com:443/api/employees: POST, PUT, GET DELETE
//http://www.server.com:443/api/employees: POST
//http://www.server.com:443/api/employees/id: PUT
//http://www.server.com:443/api/employees/id: PATCH
//http://www.server.com:443/api/employees/id: GET
//http://www.server.com:443/api/employees/id: DELETE
const register = async (employee) => {

        console.log("🌍 Fetching API:", `${SERVER_API}/api/register`);
        console.log("🔎 Sending employee:", employee); // בדיקה שהנתונים נשלחים נכון

        return await fetch(`${SERVER_API}/api/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(employee)
        });
};


// named export
const login = async (employee) => {
    return await fetch(`${SERVER_API}/api/employees/login`, {
        method: "POST",
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify(employee)
    })
}
const userApi = {
    register,
    login
}
export default userApi;
