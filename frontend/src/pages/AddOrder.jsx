// מייבא את ההוקים לניהול מצב וקונטקסט
import { useState, useContext } from "react"

// מייבא את קונטקסט האותנטיקציה כדי לקבל את פרטי המשתמש
import AuthContext from '../context/AuthContext'

// קומפוננטות לשדות קלט ובחירה
import InputField from '../components/InputField'
import SelectField from '../components/SelectField'
import DishSelector from '../components/DishSelector'

// תמונה ברירת מחדל למנה
import image0 from '../assets/A welcoming.png'

// API לניהול הזמנות
import orderApi from '../api/orderApi'

// API לקבלת תפריט יומי לפי תאריך
import dailymenuApi from "../api/dailymenuApi"

// הוק מותאם אישית לניהול סטטוס קריאות API
import useApiStatus from '../hooks/useApiStatus'

// קומפוננטת טעינה בזמן קריאה לשרת
import Spinner from '../components/Spinner'

// קובץ CSS לעיצוב הדף
import '../css/AddOrder.css'

// חישוב תאריך ושעה בפורמט ישראלי
const date = new Date();
const offset = date.getTimezoneOffset() * 60000;
const israelTime = new Date(date.getTime() - offset);
const formatted = israelTime.toISOString().replace('T', ' ').slice(0, 19);
const minDate = israelTime.toISOString().slice(0, 10);

// קומפוננטה להוספת הזמנה חדשה
function AddOrder() {
    // קבלת קונטקסט המשתמש
    const context = useContext(AuthContext);

    // מנה ברירת מחדל להצגה ברשימה
    const defaultDish = {
        dish_id: -1,
        name: 'Select an option',
        description: null,
        image: image0
    };

    // שימוש בהוק לניהול סטטוס קריאות API
    const { call, error, setError, isLoading, message, setMessage } = useApiStatus();

    // מצב ההזמנה: תאריך יצירה, תאריך יעד, שעה, מזהה מנה
    const [order, setOrder] = useState({
        create_date: formatted,
        due_date: '',
        due_hour: '',
        dish_id: ''
    });

    // רשימת המנות מתוך התפריט היומי
    const [dishList, setDishList] = useState([]);

    // מזהה המנה שנבחרה
    const [selectedDish, setSelectedDish] = useState(-1);

    // שינוי מנה נבחרת ועדכון ההזמנה
    const dishSelectorHandler = (event) => {
        setSelectedDish(event.target.value);
        if (event.target.value != -1) {
            setOrder({ ...order, dish_id: event.target.value });
        }
    };

    // הצגת תפריט יומי לפי תאריך שנבחר
    const showMenu = async () => {
        if (order.due_date && order.due_date !== '') {
            const dailymenu = await call({
                callbackApi: dailymenuApi.getDailyMenuBydate,
                id: order.due_date
            });
            if (dailymenu) {
                setDishList([defaultDish, ...dailymenu.dishes]);

            } else {
              setDishList([])
              window.setTimeout(() => {
                  setError(null);
                  setMessage(null);
              }, 3000);
            }
        }
    };

    // שינוי ערך שדה בטופס
    const changeHandler = (event) => {
        setOrder({ ...order, [event.target.id]: event.target.value });
    };

    // שליחת ההזמנה לשרת + שליחת מייל אישור
    const submitHandler = async (event) => {
        event.preventDefault();

        // בדיקות תקינות לפני שליחה
        if (order.due_hour === '') {
            setError('יש לבחור שעה');
            return;
        }
        if (order.due_date === '') {
            setError('יש לבחור תאריך');
            return;
        }
        if (order.dish_id === '') {
            setError('יש לבחור מנה');
            return;
        }

        setError('');
        const employee = context.getEmployee();

        // שליחת ההזמנה לשרת
        const response = await call({
            callbackApi: orderApi.order,
            data: { ...order, employee_id: employee.employee_id }
        });

        if (response) {
            // שליחת מייל אישור לאחר שמירת ההזמנה
            await call({
                callbackApi: orderApi.sendConfirmationEmail,
                data: response
            });

            // איפוס הטופס והצגת הודעת הצלחה
            setOrder({
                create_date: formatted,
                due_date: '',
                due_hour: '',
                dish_id: ''
            });
            setSelectedDish(-1);
            setError('');
            setMessage("📦 ההזמנה נשמרה ונשלח מייל בהצלחה");

        }
    };

    // אם יש טעינה — מציג ספינר
    if (isLoading) return <Spinner />;

    // JSX של הטופס
    return (
        <form onSubmit={submitHandler}>
            {message && <div className="message">{message}</div>}
            {error && <div className="error">{error}</div>}
            <div className="add-order">
                <div className="fields">
                    {/* שדה תאריך */}
                    <InputField
                        fieldId='due_date'
                        label="בחרו תאריך לארוחה"
                        type='date'
                        min={minDate}
                        value={order.due_date}
                        onChange={changeHandler}
                    />

                    {/* כפתור להצגת תפריט לפי תאריך */}
                    <button type="button" onClick={showMenu}>הצג תפריט</button>

                    {/* שדה בחירת שעה */}
                    {dishList.length > 0 &&
                        <SelectField
                            label="בחרו שעה לארוחה"
                            fieldId="due_hour"
                            value={order.due_hour}
                            onChange={changeHandler}
                            list={['11:30', '12:00', '12:30', '13:00', '13:30'].map(time => ({ id: time, name: time }))}
                        />
                    }

                    {/* שדה בחירת מנה מתוך התפריט */}
                    {dishList.length > 0 &&
                        <SelectField
                            label="בחרו מנה"
                            fieldId="dish_id"
                            value={selectedDish}
                            onChange={dishSelectorHandler}
                            list={dishList.map(dish => ({ ...dish, id: dish.dish_id }))}
                            showDefault={false}
                        />
                    }

                    {/* כפתור שליחה */}
                    {dishList.length > 0 &&
                        <button type="submit">הוסף הזמנה (עם דוא״ל)</button>
                    }
                </div>

                {/* תצוגה גרפית של המנות בתפריט */}
                {dishList.length > 0 &&
                    <DishSelector
                        dishArr={dishList}
                        fieldId="dish_id"
                        value={selectedDish}
                        onChange={dishSelectorHandler}
                    />
                }
            </div>
        </form>
    );
}

// מייצא את הקומפוננטה לשימוש בקבצים אחרים
export default AddOrder;