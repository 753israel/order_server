import './OrdersByCheffItem.css'
import SERVER_API from "../api/serverAddress"
function OrdersByCheffItem({ dish, quantity }) {
  if (!dish) {
    return (
      <tr>
        <td colSpan="4">❌ מנה לא זמינה</td>
      </tr>
    );
  }

  return (
    <tr>
      <td>{dish.name}</td>
      <td>{dish.description}</td>
      <td>
        <img
          src={`${SERVER_API}/images/${dish.image}`}
          alt={dish.name}
          style={{ width: '60px', height: '60px', objectFit: 'cover' }}
        />
      </td>
      <td>{quantity}</td>
    </tr>
  );
}

export default OrdersByCheffItem;