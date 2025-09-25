import { useState, useEffect } from "react";
import DishSelector from "../components/DishSelector";
import InputField from "../components/InputField";
import image0 from "../assets/A welcoming.png";
import useApiStatus from "../hooks/useApiStatus";
import dishApi from "../api/dishApi";
import dailymenuApi from "../api/dailymenuApi";
import Spinner from "../components/Spinner";
import { useParams } from "react-router-dom";
import SERVER_API from "../api/serverAddress"
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons';

import "../css/AddDailyMenu.css";

function AddDailyMenu() {
  const defaultDish = {
    dish_id: -1,
    name: "Welcome",
    description: null,
    image: image0,
  };

  const {call, error, isLoading, message, setMessage} = useApiStatus();
  const params = useParams();
  const navigate = useNavigate();
  const isEditMode = !!params.id;

  const [dailyMenu, setDailyMenu] = useState({due_date: new Date().toISOString().split("T")[0], dishes: []});
  const [selectedDish, setSelectedDish] = useState(-1);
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
    const response = await call({callbackApi: dailymenuApi.getMenuById, id: params.id});
    if (response) {
      setDailyMenu({due_date: response.due_date, dishes: response.dishes});
    }
  };

  useEffect(() => {
    loadDishes();
    if (isEditMode) {
      loadMenuById();
    }
  }, []);

  // הוספת מנה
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
      const response = await call({callbackApi: dailymenuApi.addDishToMenu, id: params.id, data: { dish_id: selectedDish }});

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

  // מחיקת מנה
  const removeDish = async (dish_id) => {
    if (isEditMode) {
      const response = await call({callbackApi: dailymenuApi.removeDishFromMenu, data: { menu_id: params.id, dish_id }});
      if (response) {
        setMessage("❌ מנה הוסרה מהתפריט");
        loadMenuById();
      }
    } else {
      setDailyMenu({...dailyMenu,dishes: dailyMenu.dishes.filter((dish) => dish.dish_id !== dish_id)});
    }
  };

  // שליחה לשרת
  const submitHandler = async (event) => {
    event.preventDefault();
    const filteredMenu = {due_date: dailyMenu.due_date,dishes: dailyMenu.dishes.map((dish) => dish.dish_id)};

    const response = isEditMode
      ? await call({callbackApi: dailymenuApi.updateDailyMenu, id: params.id, data: filteredMenu})
      : await call({callbackApi: dailymenuApi.createDailymenu, data: filteredMenu});

    if (response) {
      setMessage("✅ תפריט נשמר בהצלחה");
      setDailyMenu({due_date: new Date().toISOString().split("T")[0],dishes: []});
      if (isEditMode) {
        window.setTimeout(() => {
          navigate('/edit')
        }, 2000)
      }
    }
  };

  if (isLoading) return <Spinner />;

  return (
    <form onSubmit={submitHandler} className="AddDailyMenu">
      <h3>{isEditMode ? "עדכון תפריט קיים" : "יצירת תפריט חדש"}</h3>

      {message && <div className="status-message success">{message}</div>}
      {error && <div className="status-message error">{error}</div>}

  
      <div className="row">
            <DishSelector dishArr={dishList} fieldId="dish_id" value={selectedDish} onChange={dishSelectorHandler} />
        <InputField fieldId="due_date" label="בחרו תאריך לארוחה" type="date" value={dailyMenu.due_date} onChange={changeHandler}/>
        <div>
            <button type="button" onClick={addDish}> ➕ הוסף מנה </button>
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
                  <button type="button" title="הסר מנה" onClick={() => removeDish(dish.dish_id)}>
                     <FontAwesomeIcon icon={faTrash} />️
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

