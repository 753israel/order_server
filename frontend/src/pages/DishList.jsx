import { useState} from 'react'
import DishItem from "../components/DishItem";
import InputField from "../components/InputField";
import useApiStatus from "../hooks/useApiStatus";
import dailymenuApi from '../api/dailymenuApi';
import Spinner from '../components/Spinner';
import '../css/OrderItem.css'
import '../css/DishList.css'
import "../css/AddDailyMenu.css";

function DishList() {
    const { call, error, isLoading } = useApiStatus()
    const [date, setDate] = useState(new Date().toISOString().split("T")[0])
    const [dailymenu, setDailymenu] = useState(null)


    const loadDailymenu = async() => {
        const response = await call({callbackApi:dailymenuApi.getDailyMenuBydate, id:date})
        console.log("get daily menu by date", response)
        if(response){
            setDailymenu(response); // מקבל את התאריך ואת המנות לפי התאריך שקיבל משרת?
        }
        else{
            setDailymenu(null)
        }
    }


    if(isLoading) return (<Spinner />)

    return (
        <div>
            {error && <div className="status-message error">{error}</div>}
              <div className="orders-row">
                <InputField fieldId='due_date' label="בחירת תאריך"  type='date' value={date} onChange={event => setDate(event.target.value)} />
                <button type="button" onClick={loadDailymenu}>לחץ לצפייה בתפריט היומי 🍽️</button>
              </div>
            <div className="orders-row">
                <h2>סיכום הזמנות לאותו תפריט  🍽️</h2>
            </div>
            <div style={{height:'60vh', overflowY:"auto"}}>
                <table className="order-table">
                    <thead>
                        <tr>
                            <th>שם מנה</th>
                            <th>תיאור</th>
                            <th>תמונה</th>
                        </tr>
                    </thead>
                        <tbody>
                            {dailymenu &&  dailymenu.dishes.map((dish) => <DishItem key={dish.dish_id} dish={dish} />)}
                        </tbody>
                </table>
            </div>
        </div>
    )
}

export default DishList;