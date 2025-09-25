import React from "react";
import SERVER_API from "../api/serverAddress";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";

function OrderItem({ order, onRequestDelete }) {
  return (
    <tr>
      <td>{order.dish.name}</td>
      <td>
        <img
          src={`${SERVER_API}/images/${order.dish.image}`}
          alt={order.dish.name}
          style={{ width: "60px", height: "60px", objectFit: "cover" }}
        />
      </td>
      <td>{order.create_date}</td>
      <td>{order.due_date}</td>
      <td>{order.due_hour}</td>
      <td>₪{parseFloat(order.price).toFixed(2)}</td>
      <td>
          {/* משתמשים בפונקציית חץ כיוון שהפונקציה מקבלת ארגומנט */}
         {/* הארגומן מחייב סוגריים מעוגלים אחרי שם הפונקציה */}
         {/* וסוגריים מעוגלים אחרי שם פונקציה הוא פקודה להריץ את הפונקציה */}
         {/* לכן שמים את הקוד בפונקציית חץ והדפדפן רואה קוד של פונקציה ולא הפעלה*/}
        <button className="delete-btn" onClick={onRequestDelete}>
          <FontAwesomeIcon icon={faTrash} />
        </button>
      </td>
    </tr>
  );
}

export default OrderItem;