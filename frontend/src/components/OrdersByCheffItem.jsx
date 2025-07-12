import './OrdersByCheffItem.css'

function OrdersByCheffItem({ order }) {
  return (
    <tr>
      <td>{order.dish_id}</td>
      <td>{order.dish_count}</td>
    </tr>
  );
}

export default OrdersByCheffItem;