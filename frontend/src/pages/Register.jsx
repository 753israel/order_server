import { useState } from 'react';
import CustomInput from '../components/CustomInput';
import SelectField from '../components/SelectField';
import Spinner from '../components/Spinner';
import useApiStatus from '../hooks/useApiStatus';
import userApi from '../api/userApi';
import '../css/Register.css';

async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function Register() {
  const initialUser = {
    fullName: '',
    employee_id: '',
    email: '',
    password: '',
    phone: '',
    company_code: '',
    role: 'regular'
  };

  const [user, setUser] = useState(initialUser);
  const { call, error, isLoading, message, setMessage, setError } = useApiStatus();

  const changeHandler = (e) => {
    const { id, value } = e.target;
    //כל השדות אסור שיהיה רווח חוץ משם של משתמש
    if (id !== "fullName" && value.includes(" ")) {
      setError('Space is not valid');
      return;
    }
    setUser({ ...user, [id]: value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const hashed = await hashPassword(user.password);
    const secureUser = { ...user, password: hashed };
    const response = await call({ callbackApi: userApi.register, data: secureUser });
    if (response) {
      setMessage(`Welcome ${user.fullName}, you registered successfully!`);
      setUser(initialUser);
    }
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="form-container">
      <form onSubmit={submitHandler} className="form-grid-horizontal">
        {message && <h2 className="form-message success">{message}</h2>}
        {error && <h2 className="form-message error">{error}</h2>}

        <div className="input-pair">
          <CustomInput fieldId="fullName" label="Full Name" type="text" value={user.fullName} onChange={changeHandler} />
          <CustomInput fieldId="employee_id" label="Employee ID" type="text" value={user.employee_id} onChange={changeHandler} />
        </div>

        <div className="input-pair">
          <CustomInput fieldId="email" label="Email" type="email" value={user.email} onChange={changeHandler} />
          <CustomInput fieldId="phone" label="Phone" type="tel" value={user.phone} onChange={changeHandler} />
        </div>

        <div className="input-pair">
          <CustomInput fieldId="password" label="Password" type="password" value={user.password} onChange={changeHandler} />
          <CustomInput fieldId="company_code" label="Company Code" type="password" value={user.company_code} onChange={changeHandler} />
        </div>

        <div className="input-single full-width">
          <SelectField
            fieldId="role"
            label="Employee Type"
            value={user.role}
            onChange={changeHandler}
            list={[{ id: 'regular', name: 'Regular' }, { id: 'cheff', name: 'Cheff' }]}
          />
        </div>

        <div className="full-width">
          <button className="submit-btn" type="submit">REGISTER</button>
        </div>
      </form>
    </div>
  );
}

export default Register;