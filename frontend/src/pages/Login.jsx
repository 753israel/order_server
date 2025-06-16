import {useState} from 'react'
import InputField from '../components/InputField'
import {useNavigate} from 'react-router-dom'
import userApi from '../api/userApi'
import useApiStatus from '../hooks/useApiStatus'
import Spinner from '../components/Spinner'
import './Login.css'


function Login() {
    const navigate = useNavigate();
    const {call, error, setError, isLoading} = useApiStatus()
    const [user, setUser] = useState({ email: '', password: '' })  // [variable, setVariable()]

    // spread
    // {...user} -> {email:'', password:''}
    const changeHandler = (event) => {
        const value = event.target.value;
        if (value.includes(" ")) {
            setError('space is not valid');
            return;
        }   //4580

        // מראש האיידי שווה לקיי של הסטייט
        setUser({ ...user, [event.target.id]: event.target.value })
        // המפתח הימני ידרוס את המפתח הזהה משמאלו
        //setDish({email:'', password:'', email: event.target.value} or password: event.target.value)
    }

    // arrow function פונקציית חץ
    const loginHandler = async (event) => {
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
        // send email and password to server
        const response = await call({callbackApi: userApi.login, data:user})
        // לצורך איפוס
        if(response){
            setUser({ email: '', password: '' })
            setError('');
            if(response.role == 'cheff')
                navigate('/add-dish')
            else
                navigate('/add-order')
        }

    }

    if(isLoading) return (<Spinner />)

    return (
        <div className="login">
            <h4>{error}</h4>
            <form onSubmit={loginHandler}>
                {/*             הפונקציה שמטפלת בשינוי     מערך מהסטייט           מה שמוצג ללא ערך          סוג הקלט      הטקסט          שם השדה    */}
                <InputField fieldId='email' label='Email' type='email' placeholder="enter your email" value={user.email} onChange={changeHandler}/>
                <InputField fieldId='password'  label='Password' type='password' placeholder="enter your password" value={user.password} onChange={changeHandler}/>
                <button type="submit">LOGIN</button>
            </form>
        </div>

    )
}

export default Login;