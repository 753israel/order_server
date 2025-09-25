import { useState } from 'react'
import useApiStatus from '../hooks/useApiStatus'
import dishApi from '../api/dishApi'
import dailymenuApi from '../api/dailymenuApi'
import Spinner from '../components/Spinner'
import DishItem from '../components/DishItem'
import DailyMenuItem from '../components/DailyMenuItem'

import "../css/AddDailyMenu.css";


function Edit() {
    const { call, error, isLoading, message } = useApiStatus();
    const [dishes, setDishes] = useState([])
    const [dailyMenus, setDailyMenus] = useState([])

    const loadDishes = async () => {
        const response = await call({ callbackApi: dishApi.getDishes })
        if (response) {
            setDishes(response)
            setDailyMenus([])
        }
    }
    const loadDailyMenu = async () => {
        const response = await call({ callbackApi: dailymenuApi.getAllDailyMenu })
        if (response) {
            setDailyMenus(response)
            setDishes([])
        }
    }

    if (isLoading) return (<Spinner />)

    return (
        <div className="AddDailyMenu">
            <h3 >עדכון</h3>
            {message && <div className="status-message success">{message}</div>}
            {error && <div className="status-message error">{error}</div>}
            <div>
                <button type="button" onClick={loadDishes}> 🍽️ כל המנות </button>
                <button type="button" onClick={loadDailyMenu}> 🍽️ עדכון תפריט </button>
                {dishes.length > 0 && <div className='full-list AddDailyMenu'>
                    {
                        //map()
                        // יוצר מערך חדש
                        // מעביר כל אובייקט מהמערך לפרמטר דיש, ומחזיר דישא-ייטם לו הוא מעביר את הפרופ דיש
                        // 1. dish מעביר כל אובייקט מהמערך לפרמטר
                        // 2. DishItem מחזיר קומפוננטת
                        // 3. dish הקומפוננטה מעבירה את המשתנה dish לפרופ
                        // בסוף לכל איבר במערך המקורי יהיה איבר במערך החדש שיוצג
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
                                    {dishes.map((dish) => <DishItem key={dish.dish_id} dish={dish} canEdit={true} />)}
                                </tbody>
                            </table>
                        </div>
                    }

                </div>}

                {dailyMenus.length > 0 && <div className='full-list' style={{ height: '55vh', overflowY: 'auto' }}>
                    {
                        <ul className="selected-dishes">
                            {dailyMenus.map((menu) => <DailyMenuItem key={menu.dailymenu_id} menu={menu} />)}
                        </ul>
                    }
                </div>}
            </div>

        </div>
    )
}

export default Edit;