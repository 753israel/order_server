import { useState, useEffect, createContext } from "react";
import { useNavigate } from "react-router-dom";



const AuthContext = createContext({
    getEmployee: () => { employee_id: '' },
    setEmployee: () => { },
    getFullName: () => '',
    login: () => { },
    logout: () => { },
})


export function AuthContextProvider({ children }) {
    const navigate = useNavigate()
    const [employee, setEmployee] = useState(null);

    const getEmployee = () => {
        if (employee == null) {
            navigate('/login');
        }
        return employee;
    }
    const getFullName = () => {
        return employee != null ? employee.fullName : '';
    }
    const login = (employee) => {
        sessionStorage.setItem("employee", JSON.stringify(employee))
        setEmployee(employee);
    }
    const logout = () => {
        setEmployee(null);
        sessionStorage.removeItem("employee")
        sessionStorage.removeItem("token")
        navigate('/');
    }
    const loadEmployee = () => {
        const employeeJson = sessionStorage.getItem("employee");
        const employee = JSON.parse(employeeJson);
        setEmployee(employee);
    }
    useEffect(() => {
        loadEmployee()
    }, [])
    return (
        <AuthContext.Provider value={{ getEmployee, logout, login, getFullName }}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthContext;