import { useState } from 'react'
import InputField from '../components/InputField'
import SelectField from '../components/SelectField'
import Button from '../components/Button'
import Spinner from '../components/Spinner'
import useApiStatus from '../hooks/useApiStatus'
import userApi from '../api/userApi'

// תג סגירה   תג פתיחה
// <div>       </div>      תג

//  תג עם סגירה עצמית
// <br/>

//  פרופ     תג
//<form onSubmit={submitHandler}>
// tag  props (in html attribute)

// XML
function Register() {
    const initialEmploye = {name:'',employee_id:'', email:'', password:'', phone:'', role:'regular'};
    const [user, setUser] = useState(initialEmploye)  // [variable, setVariable()]
                          //user = employee_id: , setUser = '' | user = email: , setUser = '' ......
                          //    event.target.id,  event.target.value  |

    const {call, error, setError, isLoading}  = useApiStatus()

    // spread
    // {...user} -> {employee_id:'', email:'', ...........}
    const changeHandler = (event) =>{
        const value = event.target.value;
        if (value.includes(" ")) {
            setError('space is not valid');
            return;
        }
        // מראש האיידי שווה לקיי של הסטייט
        setUser({...user, [event.target.id]: event.target.value})
        // המפתח הימני ידרוס את המפתח הזהה משמאלו
        //setDish({employee_id:'', email:'', employee_id: event.target.value} or email: event.target.value)
    }

    // arrow function פונקציית חץ
    const submitHandler = async(event) => {
        event.preventDefault(); // מונעים מהטופס לשלוח את הנתונים שלו לשרת
        console.log(event);
        const email = user.email;
        // 0123456789
        // a@mail.com
        const shtrudel = email.indexOf("@");    // 1
        const dot = email.indexOf("\.");    // 1
        if (dot == -1) {
            setError('invalid email, must have a .');
            return;
        }
        if (dot < shtrudel) {
            setError('invalid email, @ must be before .');
            return;
        }
        if (shtrudel + 1 == dot) {    // a@.com
            setError('invalid email, . cannot be right after @');
            return;
        }
        if (user.password.length < 6) {
            setError("password must have at least 6 characters");
            return;
        }
        if (!user.employee_id.length == 6) {
            setError("employee id must have 6 numbers");
            return;
        }

        if (!user.phone.length == 10) {
            setError("phone number must have 10 numbers");
            return;
        }

        // api to call python flask register
        // Application Programming interface
        // routes השרת מאפשר להפעיל את כל מה שמוגדר ב
        // API כל מה שהשרת מאפשר להפעיל מכונה

        const response = await call({callbackApi:userApi.register, data:user});
        console.log('registered ', response);
        if(response){
            // לצורך איפוס
            setUser(initialEmploye)
        }

    }

    if(isLoading === true){
        return (<Spinner/>)
    }
    // JSX
    return (
        <div>
            <h4>{error}</h4>
            <form onSubmit={submitHandler}>
                <InputField fieldId='name' label='Name' type='text' placeholder="enter your full name" value={user.name} onChange={changeHandler}/>
                <InputField fieldId='employee_id' label='Employee ID' type='text' placeholder="enter your employee id" value={user.employee_id} onChange={changeHandler}/>
                <InputField fieldId='email' label='Email' type='email' placeholder="enter your email" value={user.email} onChange={changeHandler}/>
                <InputField fieldId='password' label='Password' type='password' placeholder="enter your password" value={user.password} onChange={changeHandler}/>
                <InputField fieldId='phone'  label='Phone' type='tel' placeholder="enter your phone number" value={user.phone} onChange={changeHandler}/>
                <SelectField fieldId='role' label='Employee type' value={user.role} onChange={changeHandler} list={[{id:'regular', name:'Regular'}, {id:'cheff', name:'Cheff'}]}/>
                <Button title="REGISTER" />
            </form>
        </div>
    )
}


export default Register;