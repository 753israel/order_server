import { useState, useEffect, createContext } from "react";
import { useNavigate } from "react-router-dom";

// IDE Integrated Development Environment
// AuthContext סביבת הפיתוח תשלים את שמות הפונקציות והשדות כשנשתמש ב
const AuthContext = createContext({
    getEmployee: () => ({ employee_id: '', fullName:'', role:'' }),
    setEmployee: () => { },
    getRole: () => { },
    getFullName: () => '',
    login: () => { },
    logout: () => { },
    home: () =>{}
})


export function AuthContextProvider({ children }) {
    const navigate = useNavigate()
    const [employee, setEmployee] = useState(null);

    const getEmployee = () => {
        return employee;
    }
    const getRole = () => {
        if(employee == null){
            return "none";
        }else{
            return employee.role;
        }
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
        home()
    }
    const loadEmployee = () => {
        const employeeJson = sessionStorage.getItem("employee");
        const employee = JSON.parse(employeeJson);
        if(employee){
            setEmployee(employee);
        }
    }
    const home = () => {
         navigate('/');
    }
    useEffect(() => {
        loadEmployee()
    }, [])
    return (
        <AuthContext.Provider value={{ getEmployee,getRole, logout, login, getFullName, home }}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthContext;