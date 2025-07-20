import SERVER_API from "../api/serverAddress"
import { useNavigate } from "react-router-dom";
import './DishItem.css'

function DishItem(props) {
    const { dish, canEdit=false } = props;
    const navigate = useNavigate()
    const onEdit = () => {
        navigate(`/edit-dish/${dish.dish_id}`)
    }
    return (<div className="dish-item">
        <h3 className="dish-attribute">{dish.name}</h3>
        <p className="dish-attribute">{dish.description}</p>
        <img src={`${SERVER_API}/images/${dish.image}`} alt={dish.name} />
        {canEdit == true && <button onClick={onEdit}>edit</button>}
    </div>
    )
}

export default DishItem;