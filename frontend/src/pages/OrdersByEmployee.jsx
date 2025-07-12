import { useState, useEffect } from "react";
import orderApi from "../api/orderApi";
import useApiStatus from "../hooks/useApiStatus";
import OrderItem from '../components/OrderItem'
import Spinner from '../components/Spinner'
import '../components/OrderItem.css'

function OrdersByEmployee() {
    const { call, error, setError, isLoading, message, setMessage } = useApiStatus();
    const [orders, setOrders] = useState([]);

    const loadOrders = async () => {
        const employeeJson = sessionStorage.getItem("employee");
        const employee = JSON.parse(employeeJson);

        const orders = await call({ callbackApi: orderApi.ordersByEmployee, id: employee.employee_id });
        setOrders(orders);
    };

    // 🗑️ פונקציית מחיקה
    const deleteOrder = async (orderId) => {
        const confirmed = window.confirm("האם אתה בטוח שברצונך למחוק את ההזמנה?");
        if (!confirmed) return;

        const result = await call({ callbackApi: orderApi.deleteOrder, id: orderId });

        if (result !== null) {
            // מסירים מהמערך המקומי
            setOrders(prev => prev.filter(order => order.order_id !== orderId));
            setMessage("ההזמנה נמחקה בהצלחה ✅");
        } else {
            setError("מחיקת ההזמנה נכשלה ❌");
            setMessage("אי אפשר למחוק מנה פחות מ־יומיים לפני תאריך היעד ❌");
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    if (isLoading) return <Spinner />;

    return (
        <div>
            <h2>סיכום הזמנות של העובד</h2>
            <div style={{height:'60vh', overflowY:"auto"}}>
                <table className="order-table">
                    <thead>
                        <tr>
                            <th>שם מנה</th>
                            <th>תאריך יצירה</th>
                            <th>תאריך יעד</th>
                            <th>שעת יעד</th>
                            <th>מחיר</th>
                            <th>פעולה</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <OrderItem
                                key={order.order_id}
                                order={order}
                                onDelete={deleteOrder} // ← מעבירים את המחיקה לרכיב
                            />
                        ))}
                    </tbody>
                </table>
            </div>

            {message && <div className="message">{message}</div>}
            {error && <div className="error">{error}</div>}
        </div>
    );
}

export default OrdersByEmployee;