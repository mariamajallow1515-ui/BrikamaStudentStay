require( 'dotenv').config();
const mongoose = require("mongoose");
const Listing = require("./models/Listing");

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  await Listing.deleteMany({});

  await Listing.create({
    title: "Single Room in Brikama Town",
    location: "Brikama, Near UTG Campus",
    area: "Brikama",
    price: 2500,
    description: "Clean single room, 5 mins walk to UTG. Water and electricity included.",
    contact: "3712345"
  });
  await Listing.create({
  title: "Shared Room in Farato",
  location: "Farato, Near Highway",
  area: "Farato",
  price: 1800,
  description: "Shared room, 10 mins to UTG",
  contact: "3712346",
  image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800"
});

await Listing.create({
  title: "Self-Contained in Gunjur",
  location: "Gunjur, Near Beach Road",
  area: "Gunjur",
  price: 3500,
  description: "Self-contained room with bathroom",
  contact: "3712347",
  image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800"
});

await Listing.create({
  title: "Single Room in Brikama New Town",
  location: "Brikama New Town",
  area: "Brikama",
  price: 2000,
  description: "Quiet single room, water and light",
  contact: "3712348",
  image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800"
});

  console.log("✅ Room added!");
  await mongoose.disconnect();
}

run();