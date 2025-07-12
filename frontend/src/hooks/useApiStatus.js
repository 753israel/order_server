import { useState } from "react"

const useApiStatus = () => {
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const call = async ({ callbackApi, id, data }) => {
    const token = sessionStorage.getItem("token") // session storage קורא את הטוקן מה
    try {
      setIsLoading(true);
      let rawResponse
      if (data && id)
        rawResponse = await callbackApi({token, id, data})
      else if (data && !id)
        rawResponse = await callbackApi({token, data})
      else if(id)
        rawResponse = await callbackApi({token, id})
      else
        rawResponse = await callbackApi({token})

      // המרה של ג׳ייסון לאובייקט
      const responseBody = await rawResponse.json();
      if (rawResponse.status == 200 || rawResponse.status == 201) {
        setError(null)  // אם הצלחנו נמחק את השגיאה
        return responseBody;
      } else if (rawResponse.status === 400) {
        // נציג הודעה שלא נשלח נתון תקין
        setError(responseBody.message)
      } else if (rawResponse.status === 403) {
        // נציג הודעה שהעובד לא נמצא
        setError(responseBody.message || "no permissions")
      } else if (rawResponse.status === 404) {
        // נציג הודעה שהעובד לא נמצא
        setError(responseBody.message)
      } else {
        // אוי / באסה
        setError("there was an unknown error, please try again later")
      }

    } catch (err) {
      console.log("useApiStatus", callbackApi, id, data);  // לשלבי הפיתוח, נדפיס את השגיאה והפרמטרים

      if (err.toString().includes("Failed to fetch")) {
        setError("Server not available")
      } else {
        setError(err.toString())
      }
    } finally {
      setIsLoading(false);
    }
    return null;
  }


  return { error, setError, call, isLoading, message, setMessage }
}

export default useApiStatus;