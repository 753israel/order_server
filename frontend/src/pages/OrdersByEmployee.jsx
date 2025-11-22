
import { useState, useEffect, useContext } from "react";
import orderApi from "../api/orderApi";
import AuthContext from "../context/AuthContext"; // הקשר לאימות משתמש
import useApiStatus from "../hooks/useApiStatus"; // hook לניהול טעינה, שגיאות והודעות
import OrderItem from "../components/OrderItem"; // רכיב להצגת שורת הזמנה
import Spinner from "../components/Spinner";
import ConfirmModal from "../components/ConfirmModal"; // חלון אישור למחיקה
import "../css/OrderItem.css";

function OrdersByEmployee() {
  const context = useContext(AuthContext); // גישה למידע על העובד המחובר

  // ניהול סטטוס API: טעינה, שגיאה, הודעה
  const { call, error, setError, isLoading, message, setMessage } = useApiStatus();

  const [orders, setOrders] = useState([]); // רשימת ההזמנות

  const [pendingDeleteId, setPendingDeleteId] = useState(null); // מזהה ההזמנה שממתינה למחיקה

  // טעינת ההזמנות לעובד
  const loadOrders = async (employee) => {
    const data = await call({
      callbackApi: orderApi.ordersByEmployee,
      id: employee.employee_id
    });
    setOrders(data); // שמירת ההזמנות ב־state
  };

  // פתיחת המודל למחיקת הזמנה מסוימת
  const requestDelete = (orderId) => {
    setPendingDeleteId(orderId);
  };

  // אישור המחיקה בפועל
  const confirmDelete = async () => {
    const orderId = pendingDeleteId;
    const result = await call({ callbackApi: orderApi.deleteOrder, id: orderId });

    if (result) {
      // מחיקה מוצלחת: סינון ההזמנה מהרשימה
      setOrders(prev => prev.filter(o => o.order_id !== orderId));
      setMessage("ההזמנה נמחקה בהצלחה ✅");

      window.setTimeout(() => {
          setMessage(null);
      }, 3000);
    } else {
      // מחיקה נכשלה: הצגת שגיאה
      setError("מחיקת ההזמנה נכשלה ❌");
      setMessage("אי אפשר למחוק מנה פחות מ־יומיים לפני תאריך היעד ❌");

      window.setTimeout(() => {
          setError(null);
          setMessage(null);
      }, 3000);
    }

    setPendingDeleteId(null); // סגירת המודל
  };

  // ביטול המחיקה וסגירת המודל
  const cancelDelete = () => {
    setPendingDeleteId(null);
  };

  // טעינה ראשונית של ההזמנות
  useEffect(() => {
    const employee = context.getEmployee(); // קבלת העובד המחובר
    if (employee) loadOrders(employee); // טעינת ההזמנות
  }, [context]);


  if (isLoading) return <Spinner />;


  return (
    <div>
      <h3 className="order-table">סיכום הזמנות של העובד</h3>

      <div style={{ height: '60vh', overflowY: "auto" }}>
        <table className="order-table">
          <thead>
            <tr>
              <th>שם מנה</th>
              <th>תמונה</th>
              <th>תאריך יצירה</th>
              <th>תאריך יעד</th>
              <th>שעת יעד</th>
              <th>מחיר</th>
              <th>הסר</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <OrderItem
                key={order.order_id}
                order={order}
                onRequestDelete={() => requestDelete(order.order_id)} // פתיחת המודל למחיקה
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* הודעות מערכת */}
      {message && <div className="message">{message}</div>}
      {error && <div className="error">{error}</div>}

      {/* מודל אישור למחיקה */}
      <ConfirmModal
        isOpen={pendingDeleteId !== null} // נפתח רק אם יש מזהה למחיקה
        message="האם אתה בטוח שברצונך למחוק את ההזמנה?"
        onConfirm={confirmDelete} // פעולה למחיקה
        onCancel={cancelDelete} // ביטול
      />
    </div>
  );
}

export default OrdersByEmployee;