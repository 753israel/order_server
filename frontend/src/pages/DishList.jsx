import {useEffect, useState} from 'react'
import DishItem from "../components/DishItem";
import InputField from "../components/InputField";
import useApiStatus from "../hooks/useApiStatus";
import dishApi from '../api/dishApi';
import dailymenuApi from '../api/dailymenuApi';
import Spinner from '../components/Spinner';

import './DishList.css'

function DishList() {
    const { call, error, isLoading } = useApiStatus()
    const [date, setDate] = useState(new Date().toISOString().split("T")[0])
    const [dailymenu, setDailymenu] = useState(null)


    const loadDailymenu = async() => {
        if(date.length === 0){
            alert('please select a date')
        }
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
            {error && <h3>{error}</h3>}
                <label>Select date</label>
                <InputField fieldId='due_date' label='Due date' type='date' value={date} onChange={event => setDate(event.target.value)} />
                <button onClick={loadDailymenu}>Show menu for day</button>
                <div className="dish-list">
                    <div className="selected-dishes">
                        {dailymenu && <div>
                        {dailymenu.dishes.map((dish) => <DishItem key={dish.dish_id} dish={dish} />)}
                        </div>}
                    </div>
                </div>
        </div>
    )
}

export default DishList;