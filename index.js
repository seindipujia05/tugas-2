const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");

const app = express();
app.use(bodyParser.json());

const DATA_FILE = "books.json";

function readData() {
  try {
    const data = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(data || "[]");
  } catch (err) {
    return [];
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}


app.get("/books", (req, res) => {
  const books = readData();
  res.json(books);
});

app.get("/books/:id", (req, res) => {
  const books = readData();
  const book = books.find(b => b.id === parseInt(req.params.id));
  if (!book) return res.status(404).json({ message: "Book not found" });
  res.json(book);
});

app.post("/books", (req, res) => {
  const books = readData();
  const newBook = {
    id: books.length ? books[books.length - 1].id + 1 : 1,
    title: req.body.title,
    author: req.body.author,
    publish: req.body.publish
  };
  books.push(newBook);
  saveData(books);
  res.status(201).json(newBook);
});

app.put("/books/:id", (req, res) => {
  const books = readData();
  const index = books.findIndex(b => b.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Book not found" });

  books[index] = { ...books[index], ...req.body };
  saveData(books);
  res.json(books[index]);
});

app.delete("/books/:id", (req, res) => {
  let books = readData();
  const newBooks = books.filter(b => b.id !== parseInt(req.params.id));
  if (books.length === newBooks.length)
    return res.status(404).json({ message: "Book not found" });

  saveData(newBooks);
  res.json({ message: "Book deleted successfully" });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});