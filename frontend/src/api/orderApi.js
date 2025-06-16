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
const order = async (order) => {
    return await fetch(`${SERVER_API}/api/orders`, {
        method: "POST",
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify(order)
    })
}


const orderApi = {
    order
}
export default orderApi;
