// מייבא את ההוק useState לניהול מצב פנימי בקומפוננטה
import { useState } from 'react'

// קומפוננטה להצגת מנה אחת בטבלה
import DishItem from "../components/DishItem";

// קומפוננטה לשדה קלט (תאריך)
import InputField from "../components/InputField";

// הוק מותאם אישית לניהול סטטוס קריאות API (טעינה, שגיאה)
import useApiStatus from "../hooks/useApiStatus";

// API לקבלת תפריט יומי לפי תאריך
import dailymenuApi from '../api/dailymenuApi';

// קומפוננטת טעינה בזמן קריאה לשרת
import Spinner from '../components/Spinner';

// קבצי CSS לעיצוב הדף
import '../css/OrderItem.css'
import '../css/DishList.css'
import "../css/AddDailyMenu.css";

// קומפוננטה להצגת רשימת מנות מתוך תפריט יומי לפי תאריך
function DishList() {
    // שימוש בהוק לניהול סטטוס קריאות API
    const { call, error, isLoading } = useApiStatus();

    // מצב של תאריך שנבחר להצגת התפריט
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

    // מצב של התפריט היומי שהתקבל מהשרת
    const [dailymenu, setDailymenu] = useState(null);

    // קריאה לשרת לקבלת תפריט יומי לפי תאריך
    const loadDailymenu = async () => {
        const response = await call({
            callbackApi: dailymenuApi.getDailyMenuBydate,
            id: date
        });

        console.log("get daily menu by date", response);

        if (response) {
            // אם התקבלה תשובה — שומר את התפריט
            setDailymenu(response);
        } else {
            // אם לא התקבלה תשובה — מאפס את התפריט
            setDailymenu(null);
        }
    };

    // אם יש טעינה — מציג ספינר
    if (isLoading) return (<Spinner />);

    // JSX של הדף: שדה תאריך, כפתור, טבלה
    return (
        <div>
            {/* הצגת שגיאה אם קיימת */}
            {error && <div className="status-message error">{error}</div>}

            {/* שורה עם שדה תאריך וכפתור טעינה */}
            <div className="orders-row">
                <InputField
                    fieldId='due_date'
                    label="בחירת תאריך"
                    type='date'
                    value={date}
                    onChange={event => setDate(event.target.value)}
                />
                <button type="button" onClick={loadDailymenu}>
                    לחץ לצפייה בתפריט היומי 🍽️
                </button>
            </div>

            {/* כותרת לטבלה */}
            <div className="orders-row">
                <h2>סיכום הזמנות לאותו תפריט 🍽️</h2>
            </div>

            {/* טבלת מנות מתוך התפריט */}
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
                        {/* אם יש תפריט — מציג את המנות בטבלה */}
                        {dailymenu && dailymenu.dishes.map((dish) => (
                            <DishItem key={dish.dish_id} dish={dish} />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

// מייצא את הקומפוננטה לשימוש בקבצים אחרים
export default DishList;