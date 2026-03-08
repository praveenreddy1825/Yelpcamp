//here we are just saving our sample data to our database and closing it

const mongoose = require("mongoose");
const cities = require("./cities");
const { places, descriptors } = require("./seedHelpers");
const Campground = require("../models/campground");

mongoose.connect("mongodb://localhost:27017/yelp-camp-maptiler");

//.then() handles the initial connection promise,
//  while mongoose.connection listens to ongoing database connection events.
const db = mongoose.connection;
db.on("error", console.error.bind(console, "connection error:"));
db.once("open", () => {
  console.log("database connected!!");
});
const sample = (arr) => arr[Math.floor(Math.random() * arr.length)];
const seedDb = async () => {
  await Campground.deleteMany({});
  for (let i = 0; i < 50; i++) {
    const randomcity = Math.floor(Math.random() * 1000);
    const price = Math.floor(Math.random() * 30);
    const camp = new Campground({
      author: "69aa6a54972cf15b2db7d844",
      location: `${cities[randomcity].city}, ${cities[randomcity].state}`,
      geometry: {
        type: "Point",
        coordinates: [
          cities[randomcity].longitude,
          cities[randomcity].latitude,
        ],
      },
      title: `${sample(descriptors)} ${sample(places)}`,

      description:
        "Lorem ipsum dolor, sit amet consectetur adipisicing elit. Ipsam, nisi?",
      price: price,
      images: [
        {
          url: "https://res.cloudinary.com/db8qwnlhx/image/upload/v1771486978/yelpcamp/dveakm2n2gfdyvvnsfed.png",
          filename: "yelpcamp/dveakm2n2gfdyvvnsfed",
        },
        {
          url: "https://res.cloudinary.com/db8qwnlhx/image/upload/v1771486976/yelpcamp/ge8d0cayzjftr63qweg4.png",
          filename: "yelpcamp/ge8d0cayzjftr63qweg4",
        },

        {
          url: "https://res.cloudinary.com/db8qwnlhx/image/upload/v1771486979/yelpcamp/k3fnpewnuxizrbudyst8.jpg",
          filename: "yelpcamp/k3fnpewnuxizrbudyst8",
        },
      ],
    });
    await camp.save();
  }
};
/**
 mongoose.connection.close() terminates the active MongoDB connection 
 and works regardless of whether the connection was established using promises
  or event listeners, because both reference the same default connection.
 */
seedDb().then(() => {
  mongoose.connection.close();
});
