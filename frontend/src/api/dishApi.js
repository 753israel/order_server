import SERVER_API from "./serverAddress"

// יוצר מנה חדשה
const createDish = async ({token, data}) => {
    return await fetch(`${SERVER_API}/api/dishes/`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: data // multipart/form-data
    })
} // ← כאן היה חסר הסוגר

// מעדכן מנה קיימת
const updateDish = async ({token, data, id}) => {
    return await fetch(`${SERVER_API}/api/dishes/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: data // multipart/form-data
    })
}

// מביא את כל המנות מהשרת
const getDishes = async ({token}) => {
    return await fetch(`${SERVER_API}/api/dishes/`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
    })
}

// מביא מנה לפי מזהה
const getDishById = async ({token, id}) => {
    return await fetch(`${SERVER_API}/api/dishes/${id}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
    })
}

const dishApi = {
    createDish,
    updateDish,
    getDishes,
    getDishById
}

export default dishApi