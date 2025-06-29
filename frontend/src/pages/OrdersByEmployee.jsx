import { useState, useEffect } from "react";
import orderApi from "../api/orderApi";
import useApiStatus from "../hooks/useApiStatus";

function OrdersByEmployee(){
    const {call, error} = useApiStatus()
    const [orders, setOrders] = useState([])

    const loadOrders = async () => {
        const employeeJson =  sessionStorage.getItem("employee");   // מקבלים את העובד כג׳ייסון
        const employee = JSON.parse(employeeJson)                   // ממירים מג׳ייסון לאובייקט
        const orders = await call({callbackApi:orderApi.ordersByEmployee, id:employee.employee_id})
        setOrders(orders)
    }
    
    useEffect(() => {
        loadOrders()
    }, [])
    return(
        <div>
            <h4>order for your</h4>
            <div>
                {orders.map(order => <div key={order.order_id}>{order.create_date}</div>)}
            </div>
        </div>
    )
}

export default OrdersByEmployee;