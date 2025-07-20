import { useState, useEffect } from "react";
import DishSelector from "../components/DishSelector";
import InputField from "../components/InputField";
import image0 from '../assets/A welcoming.png';
import useApiStatus from "../hooks/useApiStatus";
import dishApi from "../api/dishApi";
import dailymenuApi from "../api/dailymenuApi";
import Spinner from '../components/Spinner';
import { useParams } from "react-router-dom";

import './AddDailyMenu.css'

function AddDailyMenu() {
    const params = useParams();
    const defaultDish = { dish_id: -1, name: 'Welcome', description: null, image: image0 };
    const { call, error, isLoading } = useApiStatus();

    const [dailyMenu, setDailyMenu] = useState({ due_date: new Date().toISOString().split("T")[0], dishes: [] });
    const [selectedDish, setSelectedDish] = useState(-1);
    const [dishList, setDishList] = useState([]);
    const [isEdit, setIsEdit] = useState(false);

    const changeHandler = (event) => {
        setDailyMenu({ ...dailyMenu, [event.target.id]: event.target.value });
    };

    const dishSelectorHandler = (event) => {
        setSelectedDish(event.target.value);
    };

    const loadDishes = async () => {
        const dishes_from_server = await call({ callbackApi: dishApi.getDishes });
        if (dishes_from_server) {
            setDishList([defaultDish, ...dishes_from_server]);
        }
    };

    // ברגע שאין דרך להפעיל פונקציה ידנית (למשל בקליק),
    // useEffect הדרך היעילה להפעעיל בעליה של קומפוננטה היא
    // עם מערך תלויות ריק
    useEffect(() => {
        loadDishes();
        if(params.id){
            setIsEdit(true)
        }
    }, [])  // מערך תלויות ריק - הפונקציה תרוץ פעם אחת לאחר הטעינה הראשונה של הקומפוננטה
    // בפעם הראשונה בא הקומפוננטה מוצגת היוזאפקט נרשם

    const addDish = () => {
        console.log("selectedDish.dish_id ?", selectedDish);
        if (selectedDish === null || selectedDish === -1) {
            alert('cannot select this dish');
            return;
        }

        const index = dailyMenu.dishes.findIndex(dish => dish.dish_id == selectedDish);
        if (index > -1) {
            alert("dish already added");
            return;
        }
        setDailyMenu({ ...dailyMenu, dishes: [...dailyMenu.dishes, getDishById(selectedDish)] });
    };

    const getDishById = (dish_id) => {
        return dishList.find(dish => dish.dish_id == dish_id) || null;
    };

    const removeDish = (dish_id) => {
        setDailyMenu({ ...dailyMenu, dishes: dailyMenu.dishes.filter(dish => dish.dish_id != dish_id) });
    };

    const submitHandler = async (event) => {
        console.log(event);
        event.preventDefault(); // מונעים מהטופס לשלוח את הנתונים לשרת

        // 🔹 סינון הנתונים כדי לשלוח רק את השדות הקיימים בטבלה 🔹
        const filteredMenu = {
            due_date: dailyMenu.due_date,
            dishes: dailyMenu.dishes.map(dish => dish.dish_id)
        };

        console.log("Filtered data before sending:", JSON.stringify(filteredMenu, null, 2));

        // שליחת הנתונים המסוננים לשרת
        const response = await call({ callbackApi: dailymenuApi.createDailymenu, data: filteredMenu });
        console.log('filteredMenu ', response);
        if (response) {
            setDailyMenu({ due_date: new Date().toISOString().split("T")[0], dishes: [] });
            //עושים איפוס בגלל שאנחנו מכינים את הקומפוננטה לפעולה הבא
        }
    };

    if (isLoading) return <Spinner />;

    return (
        <form onSubmit={submitHandler} className="AddDailyMenu">
            <h3>Create a menu for a day</h3>
            {error && <h3>Error</h3>}
            <DishSelector dishArr={dishList} fieldId="dish_id" value={selectedDish} onChange={dishSelectorHandler} />
            <div className="row">
                {isEdit == true ? <h3>{dailyMenu.due_date}</h3> : <InputField fieldId='due_date' label='Due date' type='date' value={dailyMenu.due_date} onChange={changeHandler} /> }
                <div>
                <button type="button" onClick={addDish} >ADD DISH</button>
                    <h4>Selected dishes</h4>
                    <ul className="selected-dishes">
                        {dailyMenu.dishes.map(dish => (
                            <li key={dish.dish_id}>{dish.name} <button type="button" title="remove dish" onClick={() => removeDish(dish.dish_id)}>X</button></li>
                        ))}
                    </ul>
                </div>
            </div>

            <button type="submit">SAVE</button>
        </form>
    );
}

export default AddDailyMenu;