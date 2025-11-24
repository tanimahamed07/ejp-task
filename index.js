const express = require("express");
const app = express();
const port = process.env.PORT || 4000;
const cors = require("cors");
app.use(cors());
app.use(express.json());
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri =
  `mongodb+srv://${process.env.MONGO_DB_USER}:${process.env.MONGO_DB_PASS}@cluster0.2ss8g4p.mongodb.net/?appName=Cluster0`

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get("/", (req, res) => {
  res.send("Hello World!");
});

async function run() {
  try {
    // await client.connect();
    const database = client.db("toys-db");
    const toyCollection = database.collection("toys");

    app.get("/toys", async (req, res) => {
      const result = await toyCollection.find().toArray();
      res.send({ result, success: true });
    });
    app.get("/popular-toys", async (req, res) => {

     const result = await toyCollection.find()
      .sort({ date: -1 })
      .toArray();
      res.send({ result, success: true });
    });

    app.get("/toys/:id", async (req, res) => {
      const id = req.params.id;
      const result = await toyCollection.findOne({ _id: new ObjectId(id) });
      res.json({ result, success: true });
    });

    app.post("/add-toy", async (req, res) => {
      const toy = req.body;
      const result = await toyCollection.insertOne(toy);
      res.send({ result, success: true });
    });

    app.get("/manage-toy/:email", async (req, res) => {
      const myEmail = req.params.email;

      const result = await toyCollection
        .find({ sellerEmail: myEmail })
        .toArray();

      res.send({ result, success: true });
    });
    app.delete("/toy/:id", async (req, res) => {
      const id = req.params.id;

      const result = await toyCollection.deleteOne({ _id: new ObjectId(id) });

      res.send({ result, success: true });
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
