import { useState } from "react"
import InputField from '../components/InputField'
import SelectField from '../components/SelectField'
import DishSelector from '../components/DishSelector'
/*
      self.employee_id = employee_id
        self.create_date = create_date
        self.due_date = due_date
        self.due_hour = due_hour
        self.dish = dish
        self.price = price
*/


//function AddOrder(props)
// {dushList} ==== props.dishList
// object destruction
function AddOrder({dishList}) {
    const [order, setOrder] = useState({ create_date: new Date().toISOString().split("T")[0], due_date: '', due_hour: '', dish_id: '', price: 12 });
    const [error, setError] = useState('');

    const changeHandler = (event) => {

        // מראש האיידי שווה לקיי של הסטייט
        // onchange({target:{id:id, value:dishes[current].dish_id}})
        // event = {target:{id:id, value:dishes[current].dish_id}}
        // target = {id:id, value:dishes[current].dish_id
        // [event.target.id] = id
        // event.target.value = dishes[current].dish_id
        setOrder({ ...order, [event.target.id]: event.target.value })
    }

    const submitHandler = (event) => {
        event.preventDefault(); // מונעים מהטופס לשלוח את הנתונים שלו לשרת
        console.log(event);
        if(order.dish_id == 10){
            alert("please select a dish")
            return;
        }
        // send email and password to server
        // לצורך איפוס
        setOrder({ due_date: '', due_hour: '', dish: '' })
        setError('')
    }
    // TODO
    return (
        <form onSubmit={submitHandler}>
            <h3>{error}</h3>
            <DishSelector dishArr = {dishList} id="dish_id"  value={order.dish_id} onChange={changeHandler} />
            <SelectField label="Dish" fieldId="dish_id"  value={order.dish_id} onChange={changeHandler} list={dishList.map(dish =>{ return {...dish, id:dish.dish_id}  })}/>
            <InputField fieldId='due_date' label='Due date' type='date' value={order.due_date} onChange={changeHandler} />
            <InputField fieldId='due_hour' label='Due hour' type='time' value={order.due_hour} onChange={changeHandler} />
            <button type="submit">Add Order</button>
        </form>
    )
}

export default AddOrder