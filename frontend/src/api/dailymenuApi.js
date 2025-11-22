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

const addDishToMenu = async ({ token, id, data }) => {
  const { dish_id } = data; // object destruction דוגמא ל
  return await fetch(`${SERVER_API}/api/dailymenus/${id}/add-dish`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ dish_id })
  });
};

const updateDailyMenu = async ({ token, id, data }) => {
  return await fetch(`${SERVER_API}/api/dailymenus/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
};

const removeDishFromMenu = async ({ token, data }) => {
  const { menu_id, dish_id } = data;
  return await fetch(`${SERVER_API}/api/dailymenus/${menu_id}/remove-dish/${dish_id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
};

const getMenuById = async ({ token, id }) => {
  return await fetch(`${SERVER_API}/api/dailymenus/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
};

const dailymenuApi = {
    createDailymenu,
    getDailyMenuBydate,
    getAllDailyMenu,
    getMenuById,
    addDishToMenu,
    updateDailyMenu,
    removeDishFromMenu
}

export default dailymenuApi