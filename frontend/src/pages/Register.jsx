import { useState } from 'react';
import InputField from '../components/InputField';
import SelectField from '../components/SelectField';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import useApiStatus from '../hooks/useApiStatus';
import userApi from '../api/userApi';

// הצפנת הסיסמה
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(String(password));
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function Register() {
    const initialEmploye = {
        fullName: '',
        employee_id: '',
        email: '',
        password: '',
        phone: '',
        role: 'regular'
    };

    const [user, setUser] = useState(initialEmploye);
    const { call, error, isLoading, message, setMessage, setError } = useApiStatus();

    const changeHandler = (event) => {
        const fieldId = event.target.id; // מזהה את השדה שבו המשתמש מקליד (למשל "fullName", "email" וכו')
        const value = event.target.value; // מקבל את הטקסט שהמשתמש כתב בתוך השדה הנוכחי
        if (fieldId !== "fullName" && value.includes(" ")) { // אם השדה הוא לא fullName ויש רווח – נחשב כטעות
            setError('Space is not valid');
            return;
        }
        setUser({ ...user, [event.target.id]: value });
    };

    const submitHandler = async (event) => {
        event.preventDefault();

        const hashedPassword = await hashPassword(user.password);
        const secureUser = { ...user, password: hashedPassword };

        const response = await call({ callbackApi: userApi.register, data: secureUser });
        console.log("📊 API Call Response:", response);

        if (response) {
            setMessage(`Welcome ${user.fullName}, you registered successfully!`);
            setUser(initialEmploye); // איפוס השדות
        }
    };

    if (isLoading) {
        return <Spinner />;
    }

    return (
        <div>
            <form onSubmit={submitHandler}>
                {message && <h3>{message}</h3>}
                {error && <h3 style={{ color: 'red' }}>{error}</h3>}

                <InputField fieldId='fullName' label='Full Name' type='text' placeholder="Enter your full name" value={user.fullName} onChange={changeHandler} />
                <InputField fieldId='employee_id' label='Employee ID' type='text' placeholder="Enter your employee ID" value={user.employee_id} onChange={changeHandler} />
                <InputField fieldId='email' label='Email' type='email' placeholder="Enter your email" value={user.email} onChange={changeHandler} />
                <InputField fieldId='password' label='Password' type='password' placeholder="Enter your password" value={user.password} onChange={changeHandler} />
                <InputField fieldId='phone' label='Phone' type='tel' placeholder="Enter your phone number" value={user.phone} onChange={changeHandler} />
                <SelectField fieldId='role' label='Employee type' value={user.role} onChange={changeHandler} list={[
                    { id: 'regular', name: 'Regular' },
                    { id: 'cheff', name: 'Cheff' }
                ]} />
                <Button title="REGISTER" />
            </form>
        </div>
    );
}

export default Register;