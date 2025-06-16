import SERVER_API from '../api/serverAddress';
import './DishItem.css'

function DishItem(props) {
    const { dish } = props;

    return (<div className="dish-item">
        <h3 className="dish-attribute">{dish.name}</h3>
        <p className="dish-attribute">{dish.description}</p>
        <img src={`${SERVER_API}/images/${dish.image}`} alt={dish.name} />
    </div>
    )
}

export default DishItem;