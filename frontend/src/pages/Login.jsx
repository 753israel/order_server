import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import InputField from '../components/InputField';
import userApi from '../api/userApi';
import useApiStatus from '../hooks/useApiStatus';
import Spinner from '../components/Spinner';
import '../css/Login.css'

// פונקציה להצפנת הסיסמה (SHA-256)
async function hashPassword(password) {

    const encoder = new TextEncoder();
    const data = encoder.encode(String(password)); // המרה למחרוזת
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function Login() {
    const context = useContext(AuthContext)
    const navigate = useNavigate();
    const { call, error, setError, isLoading, message } = useApiStatus();
    const [user, setUser] = useState({ email: '', password: '' });

    const changeHandler = (event) => {
        const value = event.target.value;
        if (value.includes(" ")) {
            setError('Space is not valid');
            return;
        }
        setUser({ ...user, [event.target.id]: value });
    };

    const loginHandler = async (event) => {
        event.preventDefault();

        // הצפנת הסיסמה שהמשתמש הזין כדי להשוות עם הנתון במסד הנתונים
        const hashedPassword = await hashPassword(user.password);

        // שליחת הנתונים עם סיסמה מוצפנת
        const response = await call({ callbackApi: userApi.login, data: { email: user.email, password: hashedPassword } });

        if (response) {
            // שומרים את הטוקן
            // key      value
            // token : 4d4y784rty74f7r4f0r78w
            sessionStorage.setItem("token", response.token)
            context.login(response.employee)
            setUser({ email: '', password: '' });
            setError('');
            navigate("/");
        } else {
            setError('Incorrect email or password');
        }
    };

    if (isLoading) return (<Spinner />);

    return (
        <div className='login'>
            {message && <h2 className="form-message success">{message}</h2>}
            {error && <h2 className="form-message error">{error}</h2>}
            <form onSubmit={loginHandler}>
                <InputField  fieldId='email' label='Email' type='email' placeholder="Enter your email" value={user.email} onChange={changeHandler} />
                <InputField  fieldId='password' label='Password' type='password' placeholder="Enter your password" value={user.password} onChange={changeHandler} />
                <button type="submit">LOGIN</button>
            </form>
        </div>
    );
}

export default Login;