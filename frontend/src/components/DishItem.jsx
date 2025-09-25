import SERVER_API from "../api/serverAddress"
import { useNavigate } from "react-router-dom";
import '../css/DishItem.css'


function DishItem(props) {
  const { dish, canEdit = false } = props;
  const navigate = useNavigate()
  const onEdit = () => {
    navigate(`/edit-dish/${dish.dish_id}`)
  }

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

             {/* משתמשים בפונקציית חץ כיוון שהפונקציה מקבלת ארגומנט */}
             {/* הארגומן מחייב סוגריים מעוגלים אחרי שם הפונקציה */}
             {/* וסוגריים מעוגלים אחרי שם פונקציה הוא פקודה להריץ את הפונקציה */}
             {/* לכן שמים את הקוד בפונקציית חץ והדפדפן רואה קוד של פונקציה ולא הפעלה */}
             <div>
                 {canEdit == true && <button type="submit" onClick={onEdit}>עדכון</button>}
             </div>
      </td>
    </tr>
  );
}


export default DishItem;

