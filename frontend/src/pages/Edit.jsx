// מייבא את ההוק useState לניהול מצב פנימי בקומפוננטה
import { useState } from 'react'

// הוק מותאם אישית לניהול סטטוס קריאות API (טעינה, שגיאה, הודעות)
import useApiStatus from '../hooks/useApiStatus'

// API לקבלת רשימת מנות
import dishApi from '../api/dishApi'

// API לקבלת כל התפריטים היומיים
import dailymenuApi from '../api/dailymenuApi'

// קומפוננטת טעינה בזמן קריאה לשרת
import Spinner from '../components/Spinner'

// קומפוננטה להצגת מנה אחת בטבלה
import DishItem from '../components/DishItem'

// קומפוננטה להצגת תפריט יומי אחד ברשימה
import DailyMenuItem from '../components/DailyMenuItem'

// קובץ CSS לעיצוב הדף
import "../css/AddDailyMenu.css";

// קומפוננטה לעריכת מנות או תפריטים קיימים
function Edit() {
    // שימוש בהוק לניהול סטטוס קריאות API
    const { call, error, isLoading, message } = useApiStatus();

    //  רשימת כל המנות
    const [dishes, setDishes] = useState([]);

    // מצב של רשימת כל התפריטים היומיים
    const [dailyMenus, setDailyMenus] = useState([]);

    // state שמזהה את הכפתור הפעיל ומשמש לצביעה שלו
    const [activeButton, setActiveButton] = useState(null);

    // טוען את כל המנות מהשרת ומאפס את התפריטים
    const loadDishes = async () => {
        const response = await call({ callbackApi: dishApi.getDishes });
        if (response) {
            setDishes(response);
            setActiveButton("dishes");
            setDailyMenus([]);
        }else {
            setDailyMenus([]);
            setActiveButton(null);
        }
    };

    // טוען את כל התפריטים היומיים מהשרת ומאפס את המנות
    const loadDailyMenu = async () => {
        const response = await call({ callbackApi: dailymenuApi.getAllDailyMenu });
        if (response) {
            setDailyMenus(response);
            setActiveButton("dailyMenu");
            setDishes([]);
        }else {
            setDishes([]);
            setActiveButton(null);
        }
    };

    // אם יש טעינה — מציג ספינר
    if (isLoading) return (<Spinner />);

    // JSX של הדף: כפתורים, הודעות, טבלאות
    return (
        <div className="AddDailyMenu">
            <h3>עדכון</h3>

            {/* הודעות סטטוס */}
            {message && <div className="status-message success">{message}</div>}
            {error && <div className="status-message error">{error}</div>}

            <div>
                {/* כפתורים לטעינת מנות או תפריטים */}
                <button type="button" onClick={loadDishes}
                className={activeButton === "dishes" ? "active-btn" : ""}
                >🍽️ כל המנות </button>
                <button type="button" onClick={loadDailyMenu}
                className={activeButton === "dailyMenu" ? "active-btn" : ""}
                >🍽️ עדכון תפריט </button>

                {/* טבלת מנות אם קיימות */}
                {dishes.length > 0 && (
                    <div className='full-list AddDailyMenu'>
                        <div style={{ height: '60vh', overflowY: "auto" }}>
                            <table className="order-table">
                                <thead>
                                    <tr>
                                        <th>שם מנה</th>
                                        <th>תיאור</th>
                                        <th>תמונה</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* מציג כל מנה באמצעות קומפוננטת DishItem */}
                                    {dishes.map((dish) => (
                                        <DishItem key={dish.dish_id} dish={dish} canEdit={true} />
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* רשימת תפריטים אם קיימים */}
                {dailyMenus.length > 0 && (
                    <div className='full-list' style={{ height: '55vh', overflowY: 'auto' }}>
                        <ul className="selected-dishes">
                            {/* מציג כל תפריט באמצעות קומפוננטת DailyMenuItem */}
                            {dailyMenus.map((menu) => (
                                <DailyMenuItem key={menu.dailymenu_id} menu={menu} />
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Edit;