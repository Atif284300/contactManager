// const express = require("express");
// const mongoose = require("mongoose");
// const cors = require("cors");

// const app = express();
// const PORT = process.env.PORT || 5000;

// app.use(cors());
// app.use(express.json());

// mongoose.connect("mongodb://localhost:27017/contactsdb", {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// });

// const contactSchema = new mongoose.Schema({
//   firstName: { type: String, required: true },
//   lastName: { type: String, required: true },
//   email: { type: String, required: true, unique: true },
//   phone: { type: String, required: true },
//   address: { type: String },
//   createdAt: { type: Date, default: Date.now },
// });

// const Contact = mongoose.model("Contact", contactSchema);


// app.get("/api/contacts", async (req, res) => {
//   try {
//     const { search } = req.query;
//     let query = {};

//     if (search) {
//       query = {
//         $or: [
//           { firstName: { $regex: search, $options: "i" } },
//           { lastName: { $regex: search, $options: "i" } },
//           { email: { $regex: search, $options: "i" } },
//           { phone: { $regex: search, $options: "i" } },
//         ],
//       };
//     }

//     const contacts = await Contact.find(query).sort({ createdAt: -1 });
//     res.json(contacts);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// app.get("/api/contacts/:id", async (req, res) => {
//   try {
//     const contact = await Contact.findById(req.params.id);
//     if (!contact) {
//       return res.status(404).json({ message: "Contact not found" });
//     }
//     res.json(contact);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// app.post("/api/contacts", async (req, res) => {
//   try {
//     const contact = new Contact(req.body);
//     const savedContact = await contact.save();
//     res.status(201).json(savedContact);
//   } catch (error) {
//     if (error.code === 11000) {
//       res.status(400).json({ message: "Email already exists" });
//     } else {
//       res.status(400).json({ message: error.message });
//     }
//   }
// });

// app.put("/api/contacts/:id", async (req, res) => {
//   try {
//     const contact = await Contact.findByIdAndUpdate(req.params.id, req.body, {
//       new: true,
//       runValidators: true,
//     });
//     if (!contact) {
//       return res.status(404).json({ message: "Contact not found" });
//     }
//     res.json(contact);
//   } catch (error) {
//     if (error.code === 11000) {
//       res.status(400).json({ message: "Email already exists" });
//     } else {
//       res.status(400).json({ message: error.message });
//     }
//   }
// });

// app.delete("/api/contacts/:id", async (req, res) => {
//   try {
//     const contact = await Contact.findByIdAndDelete(req.params.id);
//     if (!contact) {
//       return res.status(404).json({ message: "Contact not found" });
//     }
//     res.json({ message: "Contact deleted successfully" });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const contactRoutes = require("./routes/contactRoutes");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// DB Connection
connectDB();

// Routes
app.use("/api/contacts", contactRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

