// מייבא את ההוק useState לניהול מצב פנימי בקומפוננטה
import { useState } from 'react';

// קומפוננטה לשדה קלט (תאריך)
import InputField from '../components/InputField';

// קומפוננטה להצגת שורת הזמנה בטבלה (מנה וכמות)
import OrdersByCheffItem from '../components/OrdersByCheffItem';

// API לקבלת הזמנות לפי תאריך
import orderApi from '../api/orderApi';

// הוק מותאם אישית לניהול סטטוס קריאות API (טעינה, שגיאה, הודעות)
import useApiStatus from '../hooks/useApiStatus';

// קומפוננטת טעינה בזמן קריאה לשרת
import Spinner from '../components/Spinner';

// קובץ CSS לעיצוב הדף
import '../css/OrdersByDate.css';

// קומפוננטה להצגת סיכום הזמנות לפי תאריך
function OrdersByDate() {
  // תאריך שנבחר להצגת ההזמנות (ברירת מחדל: היום)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  // רשימת ההזמנות שהתקבלו מהשרת
  const [orders, setOrders] = useState([]);

  // שימוש בהוק לניהול סטטוס קריאות API
  const { call, error, isLoading, message } = useApiStatus();

  // שינוי תאריך שנבחר
  const changeHandler = (event) => {
    setSelectedDate(event.target.value);
  };

  // קריאה לשרת לקבלת הזמנות לפי תאריך
  const searchOrders = async () => {
    const orders = await call({
      callbackApi: orderApi.ordersByDate,
      id: selectedDate
    });
    setOrders(orders);
  };

  // פונקציה לעיצוב תאריך בפורמט עברי (ללא שעה)
  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('he-IL', {
      timeZone: 'Asia/Jerusalem',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric'
    }).format(date);
  };

  // אם יש טעינה — מציג ספינר
  if (isLoading) return (<Spinner />);

  // JSX של הדף: שדה תאריך, כפתור, טבלת הזמנות
  return (
    <div>
      {/* הודעות סטטוס */}
      {message && <div className="status-message success">{message}</div>}
      {error && <div className="status-message error">{error}</div>}

      {/* שורת קלט תאריך וכפתור */}
      <div className="orders-row">
        <InputField
          fieldId="selectedDate"
          label="בחר תאריך"
          type="date"
          value={selectedDate}
          onChange={changeHandler}
        />
        <button type="button" onClick={searchOrders}>לחץ🍽️לכל המנות</button>
      </div>

      {/* כותרת סיכום */}
      <div>
        <div className="orders-row">
          <h4>סיכום הזמנות לתאריך {formatDate(selectedDate)} 🍽️</h4>
        </div>

        {/* טבלת ההזמנות */}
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
              {/* מציג כל שורת הזמנה באמצעות קומפוננטת OrdersByCheffItem */}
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

// מייצא את הקומפוננטה לשימוש בקבצים אחרים
export default OrdersByDate;