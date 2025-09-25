import React from "react";
import "../css/Home.css";

const images = Array.from({ length: 10 }, (_, i) => `/img/${i + 1}.jpg`);

function Home({ children }) {
  return (
    <div className="home">
      {children}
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
        <br />
      </div>

    </div>

  );
}

export default Home;
