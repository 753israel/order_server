import { useState } from 'react'
import InputField from '../components/InputField';
import OrdersByCheffItem from '../components/OrdersByCheffItem';
import orderApi from '../api/orderApi';
import useApiStatus from '../hooks/useApiStatus';
import './OrdersByDate.css'

function OrdersByDate() {
    //                                                           2025-07-05
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
    // [ {dish_name:'chicken', quantity:12} , {dish_name:'salad', quantity:7} ]
    const [orders, setOrders] = useState([])

    const { call, error, isLoading } = useApiStatus()

    const changeHandler = (event) => {
        setSelectedDate(event.target.value);
    }

    const searchOrders = async () => {
        const orders = await call({ callbackApi: orderApi.ordersByDate, id: selectedDate })
        setOrders(orders)
    }
    const formatDate = () => {
        const date = new Date(selectedDate);
        const offset = date.getTimezoneOffset() * 60000;
        const israelTime = new Date(date.getTime() - offset);
        const formattedDate = israelTime.toLocaleDateString('he', 'il') //toISOString().split('T')[0]
        return formattedDate;
    }
    return (
        <div>
            <div className="row">
                <InputField fieldId='selectedDate' label='Due date' type='date' value={selectedDate} onChange={changeHandler} />
                <button type="button" onClick={searchOrders}>SEARCH DATE</button>
            </div>
            <div>
                <h2>סיכום הזמנות של כל העובדים לתאריך {formatDate()}</h2>
                <div style={{ height: '60vh', overflowY: "auto" }}>
                    <table className="order-table">
                        <thead>
                            <tr>
                                <th>שם מנה</th>
                                <th>כמות</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map(order => (
                                <OrdersByCheffItem
                                    key={order.dish_id}
                                    order={order}
                                />
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default OrdersByDate;