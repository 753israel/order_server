import { useState } from 'react'
import TextareaField from '../components/TextareaField';
import InputField from '../components/InputField';
import dishApi from '../api/dishApi';
import useApiStatus from '../hooks/useApiStatus';
import Spinner from '../components/Spinner';
import button from '../components/Button'
import DishItem from '../components/DishItem';
import './AddDailyMenu.css'

function AddDish() {
    const { call, error, isLoading, message, setMessage } = useApiStatus();
    const [dish, setDish] = useState({ name: '', description: '', image: undefined })  // [variable, setVariable()]
    const [dishes, setDishes] = useState([])

    /**
     * i (dish)                                             key     DishItem dish=
     * 0 {dish_id:12, name:'yummy', description:null},      12      {dish_id:12, name:'yummy', description:null}
     * 1
     *
     */
    const loadDishes = async () => {
        const response = await call({ callbackApi: dishApi.getDishes })
        if (response) {
            setDishes(response)
        }
    }

    // spread
    // {...dish} -> {name:'', description:''}
    const changeHandler = (event) => {
        if (event.target.id == 'image') {
            // input type=file
            // הקובץ הנבחר נכנס למערך פנימי של האינפוט
            // הוא יהיה במיקום הראשון במערך - 0
            setDish({ ...dish, [event.target.id]: event.target.files[0] })
            return;
        }
        // מראש האיידי שווה לקיי של הסטייט
        setDish({ ...dish, [event.target.id]: event.target.value })
        // המפתח הימני ידרוס את המפתח הזהה משמאלו
        //setDish({name:'', description:'', name: event.target.value})
    }

    // פונקציית חץ
    const addDishHandler = async (event) => {
                // בדיקת הערכים לפני השליחה
        console.log("Dish object before sending:", dish);

        event.preventDefault(); // מונעים מהטופס לשלוח את הנתונים שלו לשרת
        const formData = new FormData();
        formData.append("name", dish.name);
        formData.append("description", dish.description);
        formData.append("image", dish.image);

        console.log("What we have:?",[...formData.entries()]); // בדיקה נוספת של הנתונים בתוך FormData

        const response = await call({ callbackApi: dishApi.createDish, data: formData });
        console.log("Sending request 1", response);


        if (response) {
            console.log("Sending request 2");
            setDish({ name: '', description: '', image: null });
            console.log("response", response);
            setMessage('Dish added successfully');
        }

    };
    // פונקציית חץ
//     const addDishHandler = async (event) => {
//         event.preventDefault(); // מונעים מהטופס לשלוח את הנתונים שלו לשרת
//         // formdata בגלל ששולחים תמונה (אוסף של בייטים) מתשמשים ב
//         // multipart/formdata כי השליחה בפורמט מיוחד
//         const formData = new FormData();
//         formData.append("name", dish.name);
//         formData.append("description", dish.description);
//         formData.append("image", dish.image);
//         const response = await call({ callbackApi: dishApi.createDish, data: formData })
//         if (response) {
//             console.log("response", response);
//
//             //{name:name, description:description}
//             setDish({ name: '', description: '', image: null })
//             setMessage('Dish added successfully')
//         }
//
//     }

    if(isLoading) return (<Spinner />)

    return (
        <div>
            <form onSubmit={addDishHandler}>
                {message && <h3>{message}</h3>}
                {error && <h3>{error}</h3>}
                <div>
                    <InputField type="text" label="Dish name" fieldId="name" placeholder="enter dish name" value={dish.name} onChange={changeHandler} />
                </div>
                    <InputField label="Description" fieldId="description" placeholder="enter dish description" value={dish.description} onChange={changeHandler} />
                <div>
                    <InputField type="file" label="Dish image" fieldId="image"  onChange={changeHandler} />
                </div>
                <div>
                    <button type="submit">SAVE</button>
                    <button type="button" onClick={loadDishes}>SHOW DISHES</button>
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

export default AddDish;