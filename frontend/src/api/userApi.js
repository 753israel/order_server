import SERVER_API from "./serverAddress"
// GET - תן נתונים
// POST - תוסיף נתון חדש
// PUT - קח נתון מעודכן, ודרוס אותו
// PATCH - תעדכן משהו בנתון קיים
// DELETE - מחק נתון

// API - Application Programing Interface - http הפעולות/פונקציות שאפשר להפעיל על השרת ב 
// GET http://127.0.0.1:5000/api/employees/2321


// REST נצמדנו לעקרונות הארכיטקטורה
// REST = REpresentational State Transfer
//  employee
//http://www.server.com:443/api/employees: POST, PUT, GET, DELETE PATCH
//http://www.server.com:443/api/employees: POST
//http://www.server.com:443/api/employees/id: PUT
//http://www.server.com:443/api/employees/id: PATCH
//http://www.server.com:443/api/employees/id: GET
//http://www.server.com:443/api/employees/id: DELETE
const register = async ({token, data}) => {
       return await fetch(`${SERVER_API}/api/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
};


const login = async ({token, data}) => {
    return await fetch(`${SERVER_API}/api/employees/login`, {
        method: "POST",
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify(data)
    })
}

const userApi = {
    register,
    login
}
export default userApi;
