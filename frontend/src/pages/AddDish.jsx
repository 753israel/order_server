// מייבא את ההוק useState לניהול מצב פנימי בקומפוננטה
import { useState } from 'react'

// קומפוננטה לשדה קלט (טקסט, קובץ וכו')
import InputField from '../components/InputField'

// API לניהול מנות (שליחה, קבלה, יצירה)
import dishApi from '../api/dishApi'

// הוק מותאם אישית לניהול סטטוס של קריאות API (טעינה, שגיאה, הודעה)
import useApiStatus from '../hooks/useApiStatus'

// קומפוננטת טוען (ספינר) בזמן טעינה
import Spinner from '../components/Spinner'

// קומפוננטה להצגת מנה אחת בטבלה
import DishItem from '../components/DishItem'

// קובץ CSS לעיצוב הדף
import '../css/AddDish.css'

// קומפוננטה להוספת מנה חדשה + הצגת כל המנות
function AddDish() {
    // שימוש בהוק לניהול סטטוס קריאות API
    const { call, error, isLoading, message, setMessage } = useApiStatus();

    // מצב של המנה החדשה: שם, תיאור, תמונה
    const [dish, setDish] = useState({ name: '', description: '', image: undefined });

    // מצב של רשימת כל המנות מהשרת
    const [dishes, setDishes] = useState([]);

    // טוען את כל המנות מהשרת ומעדכן את הרשימה
    const loadDishes = async () => {
        const response = await call({ callbackApi: dishApi.getDishes });
        if (response) {
            setDishes(response);
        }
    };

    // שינוי ערך שדה בטופס (כולל קובץ תמונה)
    const changeHandler = (event) => {
        if (event.target.id == 'image') {
            // אם מדובר בקובץ תמונה, שומר את הקובץ הראשון שנבחר
            setDish({ ...dish, [event.target.id]: event.target.files[0] });
            return;
        }
        // אם מדובר בטקסט, מעדכן את הערך לפי ה-id של השדה
        setDish({ ...dish, [event.target.id]: event.target.value });
    };

    // שליחת הטופס לשרת ליצירת מנה חדשה
    const addDishHandler = async (event) => {
        event.preventDefault(); // מונע שליחה רגילה של הטופס

        // יצירת אובייקט בינארי FormData לשליחת קובץ + טקסט
        const formData = new FormData();
        formData.append("name", dish.name);
        formData.append("description", dish.description);
        formData.append("image", dish.image);

        // קריאה ל-API ליצירת מנה חדשה
        const response = await call({ callbackApi: dishApi.createDish, data: formData });

        if (response) {
            // איפוס הטופס והצגת הודעת הצלחה
            setDish({ name: '', description: '', image: null });
            setMessage('🍽️ המנה נוספה בהצלחה');
        }
    };

    // אם יש טעינה — מציג ספינר
    if (isLoading) return (<Spinner />);

    // JSX של הדף: טופס + טבלה
    return (
        <div>
            <div className="add-dish">
                <h3>✏️ מנה חדשה 🍽️</h3>
                <form onSubmit={addDishHandler}>
                    {/* הודעות סטטוס */}
                    {message && <div className="status-message success">{message}</div>}
                    {error && <div className="status-message error">{error}</div>}

                    {/* שדות קלט */}
                    <InputField
                        isRtl={true}
                        type="text"
                        label="שם למנה"
                        fieldId="name"
                        placeholder="enter dish name"
                        value={dish.name}
                        onChange={changeHandler}
                    />
                    <InputField
                        isRtl={true}
                        type="text"
                        label="תיאור למנה"
                        fieldId="description"
                        placeholder="enter dish description"
                        value={dish.description}
                        onChange={changeHandler}
                    />
                    <InputField
                        type="file"
                        label="תמונה למנה"
                        fieldId="image"
                        onChange={changeHandler}
                    />

                    {/* כפתורים */}
                    <div>
                        <button type="submit">לחץ💾 לשמור מנה</button>
                        <button type="button" onClick={loadDishes}>לחץ 🍽️ לכל המנות</button>
                    </div>
                </form>
            </div>

            {/* טבלת הצגת כל המנות */}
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
                        {dishes.map((dish) => (
                            <DishItem key={dish.dish_id} dish={dish} />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AddDish;