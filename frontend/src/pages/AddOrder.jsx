import { useState, useContext } from "react"
import AuthContext from '../context/AuthContext';
import InputField from '../components/InputField'
import SelectField from '../components/SelectField'
import DishSelector from '../components/DishSelector'
import image0 from '../assets/A welcoming.png';
import orderApi from '../api/orderApi'
import dailymenuApi from "../api/dailymenuApi"
import useApiStatus from '../hooks/useApiStatus'
import Spinner from '../components/Spinner'
import '../css/AddOrder.css'

const date = new Date();
const offset = date.getTimezoneOffset() * 60000;
const israelTime = new Date(date.getTime() - offset);
const formatted = israelTime.toISOString().replace('T', ' ').slice(0, 19);

function AddOrder() {
    const context = useContext(AuthContext)
    const defaultDish = { dish_id: -1, name: 'Select an option', description: null, image: image0 };
    const { call, error, setError, isLoading, message, setMessage } = useApiStatus()
    const [order, setOrder] = useState({ create_date: formatted, due_date: '', due_hour: '11:30', dish_id: '' });
    const [dishList, setDishList] = useState([]);
    const [selectedDish, setSelectedDish] = useState(-1);

    const dishSelectorHandler = (event) => {
        setSelectedDish(event.target.value);
        if (event.target.value != -1) {
            setOrder({ ...order, dish_id: event.target.value })
        }
    };


    const showMenu = async () => {
        if (order.due_date && order.due_date != ''){
            const dailymenu = await call({ callbackApi: dailymenuApi.getDailyMenuBydate, id: order.due_date })
            if (dailymenu) {
                setDishList([defaultDish, ...dailymenu.dishes]);
            }
        }
    }

    const changeHandler = (event) => {
        setOrder({ ...order, [event.target.id]: event.target.value })
    }

    //  פונקציה חדשה — גם שומרת וגם שולחת מייל
    const submitHandler = async (event) => {
        event.preventDefault();
        const employee = context.getEmployee();

        // שמירת ההזמנה
        const response = await call({
            callbackApi: orderApi.order,
            data: { ...order, employee_id: employee.employee_id }
        });

        if (response) {
            // שליחת מייל אחרי שמירת ההזמנה
            await call({ callbackApi: orderApi.sendConfirmationEmail, data: response });

            // איפוס שדות + הודעה משולבת
            setOrder({ create_date: formatted, due_date: '', due_hour: '', dish_id: '' });
            setSelectedDish(-1);
            setError('');
            setMessage("📦 ההזמנה נשמרה ונשלח מייל בהצלחה");
        }
    };

    if (isLoading) return <Spinner />;

    return (
        <form onSubmit={submitHandler}>
            {message && <div className="message">{message}</div>}
            {error && <div className="error">{error}</div>}
            <div className="add-order">
                <div className="fields">
                    <InputField fieldId='due_date' label="בחרו תאריך לארוחה" type='date' value={order.due_date} onChange={changeHandler} />
                    <button type="button" onClick={showMenu}>הצג תפריט</button>
                    <SelectField
                        label="בחרו שעה לארוחה"
                        fieldId="due_hour"
                        value={order.due_hour}
                        onChange={changeHandler}
                        list={['11:30', '12:00', '12:30', '13:00', '13:30'].map(time => ({ id: time, name: time }))}
                    />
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
                    <button type="submit">הוסף הזמנה (עם דוא״ל)</button>
                </div>
                {dishList.length > 0 &&
                    <DishSelector dishArr={dishList} fieldId="dish_id" value={selectedDish} onChange={dishSelectorHandler} />
                }
            </div>
        </form>
    )
}

export default AddOrder