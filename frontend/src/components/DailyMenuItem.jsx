import { useNavigate } from "react-router-dom";
import "../css/DailyMenuItem.css";
import SERVER_API from "../api/serverAddress"

function DailyMenuItem({ menu }) {
  const navigate = useNavigate();
  const onEdit = () => {
    navigate(`/edit-daily-menu/${menu.dailymenu_id}`);
  };

  return (
    <div className="daily-menu-item">
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', alignItems: 'center' }}>
        <button type="button" onClick={onEdit}>עדכון תפריט</button>
        <h3>תפריט לתאריך {menu.due_date}</h3>
      </div>

      <hr />

      <div style={{ overflowX: "auto", maxHeight: '40vh', overflowY: 'auto', marginTop: "10px" }}>
        <table className="dish-table">
          <thead>
            <tr>
              <th>שם מנה</th>
              <th>תיאור</th>
              <th>תמונה</th>
            </tr>
          </thead>
          <tbody>
            {menu.dishes.map((dish) => (
              <tr key={dish.dish_id}>
                <td>{dish.name}</td>
                <td>{dish.description || "—"}</td>
                <td>
                  <img
                    src={`${SERVER_API}/images/${dish.image}`}
                     alt={dish.name}
                    style={{
                      maxHeight: "60px",
                      borderRadius: "8px",
                      boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DailyMenuItem;