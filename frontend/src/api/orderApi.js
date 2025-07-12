import SERVER_API from "./serverAddress"

// REST נצמדנו לעקרונות הארכיטקטורה
// REST = REpresentational State Transfer
//  employee
//http://www.server.com:443/api/employees: POST, PUT, GET DELETE
//http://www.server.com:443/api/employees: POST
//http://www.server.com:443/api/employees/id: PUT
//http://www.server.com:443/api/employees/id: PATCH
//http://www.server.com:443/api/employees/id: GET
//http://www.server.com:443/api/employees/id: DELETE

// const obj = {token:'1q2w3e', order:{...}}
// order(obj)
// destruction of object: const token = obj.token, const order = obj.order
  const order = async ({token, data}) => {
    console.log(data);

    return await fetch(`${SERVER_API}/api/orders/`, {
        method: "POST",
        headers:{'Content-Type':'application/json', Authorization: `Bearer ${token}`},
        body: JSON.stringify(data)
    })
}


const ordersByEmployee = async ({ token, id }) => {
   //  שולח בקשת GET לשרת עם Authorization //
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


const orderApi = {
    order,
    ordersByEmployee,
    deleteOrder,
    ordersByDate
}
export default orderApi;