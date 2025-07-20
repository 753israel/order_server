import { useState } from "react"
import {useNavigate} from 'react-router-dom'
import './apiStatus.css'

const useApiStatus = (loading=false) => {

  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState( loading);

  const navigate = useNavigate();

  const call = async ({ callbackApi, id, data }) => {
    const token = sessionStorage.getItem("token");

    try {
      setIsLoading(true);
      setError(null);
      setMessage(null);

      let rawResponse;

      if (data && id)
        rawResponse = await callbackApi({ token, id, data });
      else if (data)
        rawResponse = await callbackApi({ token, data });
      else if (id)
        rawResponse = await callbackApi({ token, id });
      else
        rawResponse = await callbackApi({ token });

      const responseBody = await rawResponse.json();
      console.log("📦 Response body:", responseBody);


      // ✅ הצלחה
      if (rawResponse.status === 200 || rawResponse.status === 201) {
        return responseBody;
      }

      if (rawResponse.status === 400 || rawResponse.status === 404) {
        setError( responseBody?.error || "❌ לא התקבלה תגובה מהשרת או קרתה שגיאה בלתי צפויה");
      } else if (rawResponse.status === 403) {
        setError("⛔ אין לך הרשאה לבצע את הפעולה");
      } else if (rawResponse.status === 401) {
        navigate("/login");
      } else {
        setError("⚠️ תקלה כללית. נסה שוב מאוחר יותר");
      }

    } catch (err) {
      console.error("❌ שגיאת תקשורת:", err);

      if (err.toString().includes("Failed to fetch")) {
        setError("🔌 השרת אינו זמין כרגע");
      } else {
        setError(err.toString());
      }
    } finally {
      setIsLoading(false);
    }

    return undefined;
  };

  return { error, setError, call, isLoading, message, setMessage };
};

export default useApiStatus;
































//import { useState } from "react";
//
//const useApiStatus = () => {
//  const [error, setError] = useState(null);
//  const [message, setMessage] = useState(null);
//  const [isLoading, setIsLoading] = useState(false);
//
//  const call = async ({ callbackApi, id, data }) => {
//    const token = sessionStorage.getItem("token");
//    console.log("🪪 token:", token);
//
//    try {
//      setIsLoading(true);
//      setError(null);
//      setMessage(null);
//
//      // קריאה לפונקציה שמבצעת את הבקשה בפועל
//      let responseBody;
//      if (data && id)
//        responseBody = await callbackApi({ token, id, data });
//      else if (data)
//        responseBody = await callbackApi({ token, data });
//      else if (id)
//        responseBody = await callbackApi({ token, id });
//      else
//        responseBody = await callbackApi({ token });
//
//      // אם התוצאה כוללת הודעת שגיאה — נעדכן את המשתמש
//      if (responseBody?.error || responseBody?.message && !responseBody[0]) {
//        console.warn("⚠️ שגיאה מהשרת:", responseBody.message);
//        setError(responseBody.message);
//        return null;
//      }
//
//      // אם הכול תקין — החזר את התוצאה
//      console.log("✅ תוצאה מהשרת:", responseBody);
//      setMessage("הפעולה הושלמה בהצלחה 🎉");
//      return responseBody;
//
//    } catch (err) {
//      console.error("❌ שגיאת רשת:", err);
//      console.log("🚨 פרמטרים שהועברו:", { callbackApi, id, data });
//
//      if (err.toString().includes("Failed to fetch")) {
//        setError("השרת אינו זמין כרגע 🔌");
//      } else {
//        setError(err.toString());
//      }
//
//      return null;
//
//    } finally {
//      setIsLoading(false);
//    }
//  };
//
//  return { error, setError, call, isLoading, message, setMessage };
//};
//
//export default useApiStatus;