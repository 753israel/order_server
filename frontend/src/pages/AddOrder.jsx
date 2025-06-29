import { useState, useEffect } from "react"
import InputField from '../components/InputField'
import SelectField from '../components/SelectField'
import DishSelector from '../components/DishSelector'
import { useNavigate } from 'react-router-dom'
import image0 from '../assets/A welcoming.png';
import dishApi from "../api/dishApi";
import orderApi from '../api/orderApi'
import dailymenuApi from "../api/dailymenuApi"
import useApiStatus from '../hooks/useApiStatus'
import Spinner from '../components/Spinner'
import './AddOrder.css'


const date = new Date();
// 🧠 מה עושה getTimezoneOffset()?
// date.getTimezoneOffset() מחזיר את ההפרש בדקות בין אזור הזמן המקומי שלך ל־UTC (שעה עולמית מתואמת). לדוגמה:
// - אם אתה בישראל בקיץ (UTC+3), הפונקציה תחזיר -180 (כלומר, אתה 3 שעות קדימה מ־UTC).
// - אם אתה בישראל בחורף (UTC+2), היא תחזיר -120.
// ✨ למה להכפיל ב־60000?
// אנחנו רוצים להפוך את הדקות למילישניות, כי האובייקט של Date עובד לפי מילישניות.
// - 1 דקה = 60 שניות × 1000 מילישניות = 60000 מילישניות.
//const offset = -180 * 60000 // נקבל -10,800,000 מילישניות


// הפרש הזמן המקומי בדקות
const offset = date.getTimezoneOffset() * 60000; // נקבל -10,800,000 מילישניות

// מקזז את הזמן לפי אזור ישראל
const israelTime = new Date(date.getTime() - offset);

// המרה לפורמט עם רווח במקום האות 'T'

// | חלק בקוד | הסבר קצר | תוצאה לדוגמה |
// | israelTime.toISOString() | ממיר את האובייקט של Date למחרוזת בפורמט תקני של ISO (תאריך + שעה) לפי UTC | "2025-06-28T12:45:37.000Z" |
// | .replace('T', ' ') | מחליף את האות T במרחב ריק, כדי שהתאריך והשעה יהיו קריאים יותר | "2025-06-28 12:45:37.000Z" |
// | .slice(0, 19) | חותך את המחרוזת כדי להיפטר מהמילישניות וה־Z | "2025-06-28 12:45:37" |
const formatted = israelTime.toISOString().replace('T', ' ').slice(0, 19);

// למשל: "2025-06-28 14:35:12"

/*
      self.employee_id = employee_id
        self.create_date = create_date
        self.due_date = due_date
        self.due_hour = due_hour
        self.dish = dish
        self.price = price
*/


//function AddOrder(props)
// {dushList} ==== props.dishList
// object destruction


function AddOrder() {
    //     const navigate = useNavigate();
    //     const loggedEmployeeId = getLoggedEmployeeId();
    const defaultDish = { dish_id: -1, name: 'Select an option', description: null, image: image0 };
    const { call, error, setError, isLoading,  message, setMessage, } = useApiStatus()
    const [order, setOrder] = useState({ create_date: formatted, due_date: '', due_hour: '11:30', dish_id: '', price: 12 });
    const [dishList, setDishList] = useState([]);
    const [selectedDish, setSelectedDish] = useState(-1);


    const dishSelectorHandler = (event) => {
        setSelectedDish(event.target.value);
        if (event.target.value != -1) {
            setOrder({ ...order, dish_id: event.target.value })
        }
    };

    // ברגע שאין דרך להפעיל פונקציה ידנית (למשל בקליק),
    // useEffect הדרך היעילה להפעעיל בעליה של קומפוננטה היא
    // עם מערך תלויות ריק
    useEffect(() => {
        if (order.due_date && order.due_date != '') {

            showMenu(order.due_date)
        }
    }, [order.due_date])  // מערך תלויות ריק - הפונקציה תרוץ פעם אחת לאחר הטעינה הראשונה של הקומפוננטה
    // בפעם הראשונה בא הקומפוננטה מוצגת היוזאפקט נרשם

    const showMenu = async (date) => {
        const dailymenu = await call({ callbackApi: dailymenuApi.getDailyMenuBydate, id: date })
        if (dailymenu) {
            setDishList([defaultDish, ...dailymenu.dishes]);
        }
    }

    const getDishById = (dish_id) => {
        return dishList.find(dish => dish.dish_id == dish_id) || null;
    };

    const removeDish = (dish_id) => {
        setDailyMenu({ ...dailyMenu, dishes: dailyMenu.dishes.filter(dish => dish.dish_id != dish_id) });
    };


    const changeHandler = (event) => {

        // מראש האיידי שווה לקיי של הסטייט
        // onchange({target:{id:id, value:dishes[current].dish_id}})
        // event = {target:{id:id, value:dishes[current].dish_id}}
        // target = {id:id, value:dishes[current].dish_id
        // [event.target.id] = id
        // event.target.value = dishes[current].dish_id
        setOrder({ ...order, [event.target.id]: event.target.value })
        // setSelectedDish(+event.target.value);
        console.log(event.target.id, event.target.value);

    }

    const submitHandler = async (event) => {
        event.preventDefault(); // מונעים מהטופס לשלוח את הנתונים שלו לשרת
        const strEmployee = sessionStorage.getItem("employee")
        const employee = JSON.parse(strEmployee)

        console.log(event, selectedDish);
        if (selectedDish === null || parseInt(selectedDish) === -1) {
            alert('cannot select this dish');
            return;
        }
        if(order.due_hour == ""){
             alert('Please select an hour');
            return;
        }
        // send email and password to server
        // לצורך איפוס
        const response = await call({ callbackApi: orderApi.order, data: {...order, employee_id: employee.employee_id} })
        console.log("Order data:", order);

        console.log(response);
        // לצורך איפוס
        if (response) {
            setOrder({ create_date: formatted, due_date: '', due_hour: '', dish_id: '', price: 12, employee_id: order.employee_id })
            setSelectedDish(-1)
            setError('')
            setMessage("Order was saved successfully")
        }
    }


    if (isLoading) return <Spinner />;

    return (
        <form onSubmit={submitHandler} >
        {message && <h3>{message}</h3>}
            {error && <h3>{error}</h3>}
            <div className="add-order">
                <div className="fields">
                    <InputField fieldId='due_date' label='Due date' type='date' value={order.due_date} onChange={changeHandler} />
                    <SelectField label="Due hour" fieldId="due_hour" value={order.due_hour} onChange={changeHandler} list={['11:30', '12:00', '12:30', '13:00', '13:30'].map((time) => { return { id: time, name:time } })}  />
                    {dishList.length > 0 &&
                        <SelectField label="Dish" fieldId="dish_id" value={selectedDish} onChange={dishSelectorHandler} list={dishList.map(dish => { return { ...dish, id: dish.dish_id } })} showDefault={false} />
                    }
                    <button type="submit">Add Order</button>
                </div>
                {dishList.length > 0 && <DishSelector dishArr={dishList} fieldId="dish_id" value={selectedDish} onChange={dishSelectorHandler} />}
            </div>
        </form>
    )
}

export default AddOrder