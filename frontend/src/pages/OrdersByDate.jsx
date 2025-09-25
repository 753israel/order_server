import { useState } from 'react';
import InputField from '../components/InputField';
import OrdersByCheffItem from '../components/OrdersByCheffItem';
import orderApi from '../api/orderApi';
import useApiStatus from '../hooks/useApiStatus';
import Spinner from '../components/Spinner';

import '../css/OrdersByDate.css';

function OrdersByDate() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [orders, setOrders] = useState([]);

  const { call, error, isLoading, message } = useApiStatus();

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


//  רק תאריך (ללא שעה)
const formatDate = (isoString) => {
  const date = new Date(isoString);

  return new Intl.DateTimeFormat('he-IL', {
    timeZone: 'Asia/Jerusalem',
    year:  'numeric',
    month: 'numeric',
    day:   'numeric'
  }).format(date);
};


if (isLoading) return (<Spinner />)

  return (
    <div>
       {message && <div className="status-message success">{message}</div>}
       {error && <div className="status-message error">{error}</div>}
          <div className="orders-row">
              <InputField fieldId="selectedDate" label="בחר תאריך"
                    type="date" value={selectedDate} onChange={changeHandler} />
               <button type="button" onClick={searchOrders}>לחץ🍽️לכל המנות</button>
          </div>
      <div>
          <div className="orders-row">
            <h4 >סיכום הזמנות לתאריך  {formatDate(selectedDate)} 🍽️ </h4>
          </div>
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