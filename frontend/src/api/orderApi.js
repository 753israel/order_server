import SERVER_API from "./serverAddress"

const order = async ({ token, data }) => {

    return await fetch(`${SERVER_API}/api/orders/`, {
        method: "POST",
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    })
}

const ordersByEmployee = async ({ token, id }) => {
    // שולח בקשת GET לשרת עם Authorization
    return await fetch(`${SERVER_API}/api/orders/employees/${id}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
    })
}

const deleteOrder = async ({ token, id }) => {
    return await fetch(`${SERVER_API}/api/orders/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
    })
}

const ordersByDate = async ({ token, id }) => {
    // שולח בקשת GET לשרת עם Authorization
    return await fetch(`${SERVER_API}/api/orders/date/${id}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
    })
}

// שאנחנו שולחים נתונים לשרת אומרים לו שהסוג נתונים מסוג ג'יסון
const sendConfirmationEmail = async ({ token, data }) => {
    return await fetch(`${SERVER_API}/api/orders/send-confirmation`, {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
};


const orderApi = {
    order,
    ordersByEmployee,
    deleteOrder,
    ordersByDate,
    sendConfirmationEmail
}
export default orderApi;
