import SERVER_API from "./serverAddress"

const createDish = async (dish) => {
    return await fetch(`${SERVER_API}/api/dishes`, {
        method: "POST",
        body: dish
    })
}

const getDishes = async () => {
    console.log(SERVER_API);

    return await fetch(`${SERVER_API}/api/dishes`)
}
const dishApi = {
    createDish,
    getDishes
}

export default dishApi