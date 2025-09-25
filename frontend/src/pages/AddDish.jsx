import { useState } from 'react'
import InputField from '../components/InputField'
import dishApi from '../api/dishApi'
import useApiStatus from '../hooks/useApiStatus'
import Spinner from '../components/Spinner'
import DishItem from '../components/DishItem'

import '../css/AddDish.css'


function AddDish() {
    const { call, error, isLoading, message, setMessage } = useApiStatus();
    const [dish, setDish] = useState({ name: '', description: '', image: undefined })  // [variable, setVariable()]
    const [dishes, setDishes] = useState([])


    const loadDishes = async() => {
        const response = await call({callbackApi:dishApi.getDishes})
        if(response){
            setDishes(response)
        }
    }

    // spread
    // {...dish} -> {name:'', description:''}
    const changeHandler = (event) => {
        if (event.target.id == 'image') {
            console.log("Selected file:", event.target.files[0]);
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
    const addDishHandler = async (event) => {
        event.preventDefault(); // מונעים מהטופס לשלוח את הנתונים שלו לשרת
        const formData = new FormData();
        formData.append("name", dish.name);
        formData.append("description", dish.description);
        formData.append("image", dish.image);

        const response = await call({ callbackApi: dishApi.createDish, data: formData });

        if (response) {
            setDish({ name: '', description: '', image: null });
            setMessage('🍽️ המנה נוספה בהצלחה');
        }

    };

    if(isLoading) return (<Spinner />)

    return (
        <div>
           <div className="add-dish">
                <h3>✏️ מנה חדשה 🍽️</h3>
                <form onSubmit={addDishHandler}>
                      {message && <div className="status-message success">{message}</div>}
                      {error && <div className="status-message error">{error}</div>}
                     <InputField isRtl={true} type="text" label="שם למנה" fieldId="name" placeholder="enter dish name" value={dish.name} onChange={changeHandler} />
                     <InputField isRtl={true} type="text" label="תיאור למנה" fieldId="description" placeholder="enter dish description" value={dish.description} onChange={changeHandler} />
                     <InputField  type="file" label="תמונה למנה" fieldId="image"  onChange={changeHandler} />
                    <div>
                        <button type="submit">לחץ💾 לשמור מנה</button>
                        <button type="button" onClick={loadDishes}>לחץ 🍽️לכל המנות </button>
                    </div>
                </form>
           </div>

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
                            {dishes.map((dish) => <DishItem key={dish.dish_id} dish={dish} />)}
                        </tbody>
                </table>
             </div>
        </div>
    )
}

export default AddDish;