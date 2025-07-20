import DishItem from './DishItem'
import { useNavigate } from "react-router-dom";

function DailyMenuItem({ menu }) {

    const navigate = useNavigate()
    const onEdit = () => {
        navigate(`/edit-daily-menu/${menu.dailymenu_id}`)
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <button type="button" onClick={onEdit}>עדכון תפריט</button>
                <h3>{menu.due_date} תפריט לתאריך</h3>
            </div>


            <hr />
            <div>
                {
                    <ul style={{ height: '35vh', overflowY: 'auto' }}>
                        {menu.dishes.map((dish) => <DishItem key={dish.dish_id} dish={dish} />)}
                    </ul>
                }
            </div>
        </div>
    )
}

export default DailyMenuItem