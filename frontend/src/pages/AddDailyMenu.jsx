// מייבא את ההוקים לניהול מצב פנימי וריצת קוד בעת טעינת הקומפוננטה
import { useState, useEffect } from "react";

// קומפוננטה לבחירת מנה מתוך רשימה
import DishSelector from "../components/DishSelector";

// קומפוננטה לשדה קלט (למשל תאריך)
import InputField from "../components/InputField";

// תמונה ברירת מחדל למנה
import image0 from "../assets/A welcoming.png";

// הוק מותאם אישית לניהול סטטוס של קריאות API (טעינה, שגיאה, הודעות)
import useApiStatus from "../hooks/useApiStatus";

// API לקבלת מנות מהשרת
import dishApi from "../api/dishApi";

// API לניהול תפריטים יומיים
import dailymenuApi from "../api/dailymenuApi";

// קומפוננטת טעינה בזמן קריאה לשרת
import Spinner from "../components/Spinner";

// מאפשר גישה לפרמטרים מה-URL (למשל id של תפריט לעריכה)
import { useParams } from "react-router-dom";

// כתובת השרת להצגת תמונות
import SERVER_API from "../api/serverAddress";

// מאפשר ניווט בין דפים
import { useNavigate } from "react-router-dom";

// אייקון של פח למחיקת מנה
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons';

// קובץ CSS לעיצוב הדף
import "../css/AddDailyMenu.css";

// חישוב תאריך מינימלי לפי זמן ישראל
const date = new Date();
const offset = date.getTimezoneOffset() * 60000;
const israelTime = new Date(date.getTime() - offset);
const minDate = israelTime.toISOString().slice(0, 10);

// קומפוננטה לניהול תפריט יומי (יצירה או עריכה)
function AddDailyMenu() {

  const defaultDish = {
    dish_id: -1,
    name: "Welcome",
    description: null,
    image: image0,
  };

  const { call, error, isLoading, message, setMessage, setError } = useApiStatus();
  const params = useParams();
  const navigate = useNavigate();
  const isEditMode = !!params.id;  // אם יש ערך params.id אז תחזיר true ואחרת תחזיר false

  // useState שומר את מצב התפריט היומי: תאריך ורשימת מנות.
  // זהו hook שמאפשר לקומפוננטה לשמור ערכים פנימיים ולהגיב לשינויים.
  const [dailyMenu, setDailyMenu] = useState({
    due_date: new Date().toISOString().split("T")[0],
    dishes: []
  });

  // מזהה של המנה שנבחרה מתוך הרשימה
  const [selectedDish, setSelectedDish] = useState(-1);

  // רשימת כל המנות שהתקבלו מהשרת
  const [dishList, setDishList] = useState([]);

  const changeHandler = (event) => {
    setDailyMenu({ ...dailyMenu, [event.target.id]: event.target.value });
  };

  const dishSelectorHandler = (event) => {
    setSelectedDish(event.target.value);
  };

  const getDishById = (dish_id) =>
    dishList.find((dish) => dish.dish_id == dish_id) || null;

  const loadDishes = async () => {
    const dishes_from_server = await call({ callbackApi: dishApi.getDishes });
    if (dishes_from_server) {
      setDishList([defaultDish, ...dishes_from_server]);
    }
  };

  const loadMenuById = async () => {
    const response = await call({
      callbackApi: dailymenuApi.getMenuById,
      id: params.id
    });
    if (response) {
      setDailyMenu({ due_date: response.due_date, dishes: response.dishes });
    }
  };

  // useEffect מריץ את הקוד פעם אחת כשהקומפוננטה נטענת.
  // כאן אנחנו טוענים את רשימת המנות, ואם מדובר בעריכה — טוענים גם את התפריט הקיים.
  useEffect(() => {
    loadDishes();
    if (isEditMode) {
      loadMenuById();
    }
  }, []);

  const addDish = async () => {
    if (selectedDish === null || selectedDish === -1) {
      alert("לא ניתן לבחור את המנה הזו");
      return;
    }

    const index = dailyMenu.dishes.findIndex((dish) => dish.dish_id == selectedDish);
    if (index > -1) {
      alert("המנה כבר נוספה");
      return;
    }

    if (isEditMode) {
      const response = await call({
        callbackApi: dailymenuApi.addDishToMenu,
        id: params.id,
        data: { dish_id: selectedDish }
      });

      if (response) {
        setMessage("✅ מנה נוספה לתפריט!");
        loadMenuById();
      }
    } else {
      const dish = getDishById(selectedDish);
      setDailyMenu({
        ...dailyMenu,
        dishes: [...dailyMenu.dishes, dish],
      });
    }
  };

  const removeDish = async (dish_id) => {
    if (isEditMode) {
      const response = await call({
        callbackApi: dailymenuApi.removeDishFromMenu,
        data: { menu_id: params.id, dish_id }
      });
      if (response) {
        loadMenuById();
        setMessage("❌ מנה הוסרה מהתפריט");
      }
    } else {
      setDailyMenu({
        ...dailyMenu,
        dishes: dailyMenu.dishes.filter((dish) => dish.dish_id !== dish_id)
      });
    }
  };

  const submitHandler = async (event) => {
    event.preventDefault();

    const filteredMenu = {
      due_date: dailyMenu.due_date,
      //(dish)  ערך שמתקבל בפונקציה
      // => החזר ערך

      //                                   חשב ערך    החזר  פרמטר
      dishes: dailyMenu.dishes.map((dish) => dish.dish_id)
    };

    const response = isEditMode
      ? await call({
          callbackApi: dailymenuApi.updateDailyMenu,
          id: params.id,
          data: filteredMenu
        })
      : await call({
          callbackApi: dailymenuApi.createDailymenu,
          data: filteredMenu
        });

    if (response) {
      setMessage("✅ תפריט נשמר בהצלחה");

      window.setTimeout(() => {
          setMessage(null);
      }, 3000);

      setDailyMenu({
        due_date: new Date().toISOString().split("T")[0],
        dishes: []
      });
      if (isEditMode) {
        window.setTimeout(() => {
          navigate('/edit');
        }, 2000);
      }
    }else {
      window.setTimeout(() => {
          setError(null);
      }, 3000);
    }
  };

  if (isLoading) return <Spinner />;

  return (
    <form onSubmit={submitHandler} className="AddDailyMenu">
      <h3>{isEditMode ? "עדכון תפריט קיים" : "יצירת תפריט חדש"}</h3>

      {message && <div className="status-message success">{message}</div>}
      {error && <div className="status-message error">{error}</div>}

      <div className="row">
        <DishSelector
          dishArr={dishList}
          fieldId="dish_id"
          value={selectedDish}
          onChange={dishSelectorHandler}
        />
        <InputField
          fieldId="due_date"
          label="בחרו תאריך לארוחה"
          type="date"
          min={minDate}
          value={dailyMenu.due_date}
          onChange={changeHandler}
        />
        <div>
          <button type="button" onClick={addDish}>➕ הוסף מנה</button>
        </div>
      </div>

      <h4>🍽️ מנות בתפריט:</h4>
      <div className="table-container">
        <table className="dish-table">
          <thead>
            <tr>
              <th>שם מנה</th>
              <th>תיאור</th>
              <th>תמונה</th>
              <th>הסר</th>
            </tr>
          </thead>
          <tbody>
            {dailyMenu.dishes.map((dish) => (
              <tr key={dish.dish_id}>
                <td>{dish.name}</td>
                <td>{dish.description || "—"}</td>
                <td>
                  <img
                    src={`${SERVER_API}/images/${dish.image}`}
                    alt={dish.name}
                    style={{ width: "60px", borderRadius: "8px" }}
                  />
                </td>
                <td>
                  <button
                    type="button"
                    title="הסר מנה"
                    onClick={() => removeDish(dish.dish_id)}
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="submit">💾 שמור תפריט</button>
    </form>
  );
}

export default AddDailyMenu;