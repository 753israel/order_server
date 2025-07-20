import { useState } from 'react'
import useApiStatus from '../hooks/useApiStatus'
import dishApi from '../api/dishApi'
import dailymenuApi from '../api/dailymenuApi'
import Spinner from '../components/Spinner'
import DishItem from '../components/DishItem'
import DailyMenuItem from '../components/DailyMenuItem'


function Edit() {
    const { call, error, isLoading, message, setMessage } = useApiStatus();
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
        <div>
            <h2>עדכון</h2>
            <div>

                <button type="button" onClick={loadDishes}> 🍽️ כל המנות </button>
                <button type="button" onClick={loadDailyMenu}> 🍽️ עדכון תפריט </button>
              { dishes.length > 0 && <div className='full-list AddDailyMenu'>
                    {
                        // יוצר מערך חדש
                        // מעביר כל אובייקט מהמערך לפרמטר דיש, ומחזיר דישאייטם לו הוא מעביר את הפרופ גיש
                        // 1. dish מעביר כל אובייקט מהמערך לפרמטר
                        // 2. DishItem מחזיר קומפוננטת
                        // 3. dish הקומפוננטה מעבירה את המשתנה dish לפרופ
                        // בסוף לכל איבר במערך המקורי יהיה איבר במערך החדש שיוצג
                        <ul className="selected-dishes">
                            {dishes.map((dish) => <DishItem key={dish.dish_id} dish={dish} canEdit={true} />)}
                        </ul>
                    }

                </div>}

                {dailyMenus.length > 0 && <div className='full-list' style={{height:'55vh', overflowY:'auto'}}>
                    {
                        <ul className="selected-dishes">
                            {dailyMenus.map((menu) => <DailyMenuItem key={menu.dailymenu_id} menu={menu}/>  )}
                        </ul>
                    }
                </div>}
            </div>

        </div>
    )
}

export default Edit;