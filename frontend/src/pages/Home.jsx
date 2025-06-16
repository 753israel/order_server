import React from "react";
import "./Home.css"; // Import your CSS file

const images = Array.from({ length: 10 }, (_, i) => `/img/${i + 1}.jpg`);

function Home() {
  return (
    <div className="wrapper">
      <div className="items">
        {images.map((src, index) => (
          <div
            key={index}
            className="item"
            style={{
              backgroundImage: `url(${src})`,
            }}
            tabIndex={index + 1}
          ></div>
        ))}
      </div>
    </div>
  );
}

export default Home;
