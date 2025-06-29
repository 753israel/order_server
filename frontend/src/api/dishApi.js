import SERVER_API from "./serverAddress"

const createDish = async ({token, data}) => {
    return await fetch(`${SERVER_API}/api/dishes/`, {
        method: "POST",
        headers:{Authorization: `Bearer ${token}`},
        body: data
    })
}

const getDishes = async ({token}) => {
    return await fetch(`${SERVER_API}/api/dishes/`, {
        method: "GET",
        headers:{Authorization: `Bearer ${token}`},
    })
}
const dishApi = {
    createDish,
    getDishes
}

export default dishApi