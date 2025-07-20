import { useState, useEffect } from 'react'
import InputField from '../components/InputField'
import dishApi from '../api/dishApi'
import useApiStatus from '../hooks/useApiStatus'
import Spinner from '../components/Spinner'
import SERVER_API from "../api/serverAddress"
import DishItem from '../components/DishItem'
import { useParams, useNavigate } from 'react-router-dom'

function EditDish() {
    const params = useParams()
    const navigate =  useNavigate();
    console.log('params.dish_id', params.dish_id)
    const { call, error, setError, isLoading, message, setMessage } = useApiStatus(true);
    const [dish, setDish] = useState({ name: '', description: '', image: undefined })  // [variable, setVariable()]
    const [dishes, setDishes] = useState([])

    const loadDishes = async () => {
        const response = await call({ callbackApi: dishApi.getDishes })
        if (response) {
            setDishes(response)
        }
    }
    const loadDish = async () => {
        const response = await call({ callbackApi: dishApi.getDishById, id: params.dish_id })
        if (response) {

            setDish(response)
        }
    }

    useEffect(() => {
        loadDish();
    }, [])

    const changeHandler = (event) => {
        if (event.target.id == 'image') {
            setDish({ ...dish, [event.target.id]: event.target.files[0] })
            return;
        }
        setDish({ ...dish, [event.target.id]: event.target.value })
    }

    const updateDishHandler = async (event) => {
        event.preventDefault(); // מונעים מהטופס לשלוח את הנתונים שלו לשרת
        if(!params.dish_id){
            setMessage('Invalid Dish ID');
            return;
        }
        const formData = new FormData();
        formData.append("name", dish.name);
        formData.append("description", dish.description);
        formData.append("image", dish.image);
        formData.append("dish_id", params.dish_id);

        const response = await call({ callbackApi: dishApi.updateDish, id: params.dish_id, data: formData });
        console.log("📦 Response inside updateDishHandler:", response);

        // אם קיימת שגיאה בתוך התגובה — מציגים אותה
        if (!response || response?.error) {
          setMessage(null);
          return;
        }

        // אם אין שגיאה והתגובה תקינה — הצלחה!
        setMessage("✅ המנה עודכנה בהצלחה!");
        setError(null); // מנקה שגיאות ישנות

    };


    if (isLoading) return (<Spinner />)

    return (
        <div>
            <h3>✏️ עדכון מנה</h3>
            <form onSubmit={updateDishHandler}>
                {message && <div className="status-message success">{message}</div>}
                {error && <div className="status-message error">{error}</div>}

                <InputField type="text" label="Dish name" fieldId="name" placeholder="enter dish name" value={dish.name} onChange={changeHandler} />

                <InputField label="Description" fieldId="description" placeholder="enter dish description" value={dish.description} onChange={changeHandler} />
                <div>
                    <img
                        src={`${SERVER_API}/images/${dish.image}`}
                        alt={dish.name}
                        style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                    />
                </div>
                <InputField type="file" required={false} label="Dish image" fieldId="image" onChange={changeHandler} />

                <div>
                    <button type="submit">💾 שמור עדכון</button>

                </div>
            </form>

            <div className='full-list AddDailyMenu'>
                {
                    // יוצר מערך חדש
                    // מעביר כל אובייקט מהמערך לפרמטר דיש, ומחזיר דישאייטם לו הוא מעביר את הפרופ גיש
                    // 1. dish מעביר כל אובייקט מהמערך לפרמטר
                    // 2. DishItem מחזיר קומפוננטת
                    // 3. dish הקומפוננטה מעבירה את המשתנה dish לפרופ
                    // בסוף לכל איבר במערך המקורי יהיה איבר במערך החדש שיוצג
                    <ul className="selected-dishes">
                        {dishes.map((dish) => <DishItem key={dish.dish_id} dish={dish} />)}
                    </ul>
                }
            </div>
        </div>
    )
}

export default EditDish