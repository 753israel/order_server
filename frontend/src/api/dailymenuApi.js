import SERVER_API from "./serverAddress"

const createDailymenu = async ({token, data}) => {
    return await fetch(`${SERVER_API}/api/dailymenus/`, {
        method: "POST",
        headers:{'Content-Type':'application/json', Authorization: `Bearer ${token}`},
        body: JSON.stringify(data)
    })
}

const getDailyMenuBydate = async({token, id}) =>{
    return await fetch(`${SERVER_API}/api/dailymenus/duedate/${id}`, {
        headers:{Authorization: `Bearer ${token}`}
    })
}
const getAllDailyMenu = async({token}) =>{
    return await fetch(`${SERVER_API}/api/dailymenus/`, {
        headers:{Authorization: `Bearer ${token}`}
    })
}
const dailymenuApi = {
    createDailymenu,
    getDailyMenuBydate,
     getAllDailyMenu
}

export default dailymenuApi
/*
    // כתובת ה-API של השרת המקומי (שנמצא על localhost עם פורט 5000)
const SERVER_API = "http://127.0.0.1:5000";

// פונקציה אסינכרונית ליצירת תפריט יומי חדש בשרת
const createDailymenu = async (dailymenu) => {
    return await fetch(`${SERVER_API}/api/dailymenus`, { // שולח בקשת POST לכתובת /api/dailymenus בשרת
        method: "POST", // מציין שסוג הבקשה הוא POST, כלומר שליחת נתונים
        headers:{'Content-Type':'application/json'}, // מגדיר את סוג הנתונים כ-JSON
        body: dailymenu // התוכן שנשלח בבקשה - המידע על התפריט היומי
    })
}

// יצירת אובייקט בשם dailymenuApi שמכיל את הפונקציה createDailymenu
const dailymenuApi = {
    createDailymenu
}

// מייצא את האובייקט dailymenuApi כדי שניתן יהיה להשתמש בו בקובצי JavaScript אחרים
export default dailymenuApi;
*/