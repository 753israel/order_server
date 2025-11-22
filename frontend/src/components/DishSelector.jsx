import SERVER_API from "../api/serverAddress"
import { useState, useEffect } from 'react';
import '../css/DishSelector.css'



function DishSelector(props) {
    // object destruct
    const { dishArr, id, value, onChange } = props

    // array destcruct
    const [dishes, setDishes] = useState([])    // מערך המנות
    const [current, setCurrent] = useState(0)   // מיקום במערך המנות

    // useEffect( function(){}, [] )
    // אם המערך (הפרמטר השני) ריק, ריאקט תריץ את הפונקציה (הפרמטר הראשון) פעם אחת - בכל פעם שהקומפוננטה מוצגת
    useEffect(() => {
        setDishes([...dishArr])
        // setTimeout( () => {
        //     setDishes(dishArr)
        // }, 2000)    // המתן 2 שניות ואז הפעל את הפונקציה

    }, [dishArr])

    // רק בעתיד אם נרצה לעשות עריכה ל- order
    useEffect(() => {
        if (dishArr.length === 0 || !value) return;
        // נחפש את מספר המנה במערך המנות כדי למצוא א המיקום של המנה במערך
        const index = dishArr.findIndex(dish => dish.dish_id == value);
        if (index > -1 && index != current) {
            // אם מצאנו את המנה, נשמור את המיקום
            setCurrent(index)
        }
    }, [value])

    useEffect(() => {
        // value אם יש מערך והערך החדש שנבחר במערך שונה ממה שהתקבל ב
        if (dishes.length > 0 && value != dishes[current].dish_id)
            // נניח אינדקס שווה ל 3
            // נבנה אובייקט בצורה
            // id הערך שהתקבל לפרופ
            // value המזהה של המנה במיקום 3 שמערך המנות
            // target:{id:"dish_id", value:12}
            // onchange אובייקט ישלח כפרמטר לפונקציה
            onChange({ target: { id: id, value: dishes[current].dish_id } })
    }, [current])

    // לכיוון האפס
    const left = () => {
        setCurrent((currentValue) => {
            let dishIndex;
            if (currentValue > 0) {
                dishIndex = currentValue - 1; // האינדקס יהיה האיבר הקודם
            } else {
                dishIndex = dishes.length - 1; // האינדקס יהיה האיבר האחרון במערך
            }
            return dishIndex;
        })
    }

    // לכיוון האחרון
    const right = () => {
        setCurrent((currentValue) => {
            let dishIndex;
            if (currentValue < dishes.length - 1) {
                dishIndex = currentValue + 1;
            } else {
                dishIndex = 0;
            }
            return dishIndex;
        })
    }

    if (dishes.length == 0) {
        return (<div>Loading, please wait</div>)
    }

    return (
        <div className="carousel-container">
            <div className='carousel'>
                <button className="btn-move btn-move-left" type="button" onClick={left}> {"⮜"} </button>
                <img src={dishes[current].dish_id === -1 ? dishes[current].image : `${SERVER_API}/images/${dishes[current].image}`} alt={dishes[current].name} />
                <button className="btn-move btn-move-right" type="button" onClick={right}> {"⮞"} </button>
            </div>
            <h3 className="dish-name">{dishes[current].name}</h3>
        </div>
    )
}

export default DishSelector