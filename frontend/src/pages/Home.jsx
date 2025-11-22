// מייבא את React לצורך יצירת קומפוננטה
import React from "react";

// מייבא קובץ CSS לעיצוב דף הבית
import "../css/Home.css";

// יוצר מערך של 10 כתובות תמונה (img/1.jpg עד img/10.jpg)
// Array.from יוצרת מערך באורך 10, וממפה כל אינדקס לנתיב תמונה
const images = Array.from({ length: 10 }, (_, i) => `/img/${i + 1}.jpg`);

// קומפוננטת Home מציגה את דף הבית ואת התמונות ברקע
function Home({ children }) {
  return (
    <div className="home">
      {/* מציג את כל הקומפוננטות הפנימיות שנשלחו כ-children */}
      {children}

      {/* עטיפה של גלריית התמונות */}
      <div className="wrapper">
        <div className="items">
          {/* מציג כל תמונה כרקע של div נפרד */}
          {images.map((src, index) => (
            <div
              key={index} // מפתח ייחודי לכל אלמנט ברשימה
              className="item" // מחלקת עיצוב לכל תמונה
              style={{
                backgroundImage: `url(${src})`, // הגדרת רקע כתמונה
              }}
              tabIndex={index + 1} // מאפשר ניווט עם מקלדת
            ></div>
          ))}
        </div>
        <br />
      </div>
    </div>
  );
}

// מייצא את הקומפוננטה לשימוש בקבצים אחרים
export default Home;