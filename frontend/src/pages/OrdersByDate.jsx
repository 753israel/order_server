import { useState } from 'react';
import InputField from '../components/InputField';
import OrdersByCheffItem from '../components/OrdersByCheffItem';
import orderApi from '../api/orderApi';
import useApiStatus from '../hooks/useApiStatus';
import './OrdersByDate.css';

function OrdersByDate() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [orders, setOrders] = useState([]);

  const { call, error, isLoading } = useApiStatus();

  const changeHandler = (event) => {
    setSelectedDate(event.target.value);
  };

  const searchOrders = async () => {
    const orders = await call({
      callbackApi: orderApi.ordersByDate,
      id: selectedDate
    });
    setOrders(orders);
  };

  const formatDate = () => {
    const date = new Date(selectedDate);
    const offset = date.getTimezoneOffset() * 60000;
    const israelTime = new Date(date.getTime() - offset);
    return israelTime.toLocaleDateString('he', 'il');
  };


  return (
    <div>
      <div className="row">
        <InputField fieldId="selectedDate" label="Due date" type="date" value={selectedDate} onChange={changeHandler} />
        <button type="button" onClick={searchOrders}>SEARCH DATE</button>
      </div>
      <div>
        <h2>סיכום הזמנות לתאריך {formatDate()}</h2>
        <div style={{ height: '60vh', overflowY: "auto" }}>
          <table className="order-table">
            <thead>
              <tr>
                <th>שם מנה</th>
                <th>תיאור</th>
                <th>תמונה</th>
                <th>כמות</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <OrdersByCheffItem
                  key={order.dish.dish_id}
                  dish={order.dish}
                  quantity={order.dish_count}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default OrdersByDate;