const express = require("express");
const app = express();
app.use(express.json());

const authorController = require("./controllers/authorController");
const bookController = require("./controllers/bookController");
const bookCopyController = require("./controllers/bookCopyController");

// Connection test
app.get("/db-test", authorController.testConnection);

// Categories (fixed list, no database)
app.get("/categories", (req, res) => {
  res.json([
    { id: 1, name: "Fiction" },
    { id: 2, name: "Non-Fiction" },
    { id: 3, name: "Biography" },
  ]);
});

// Author routes
app.get("/authors", authorController.getAllAuthors);
app.get("/authors/:id", authorController.getAuthorById);
app.post("/authors", authorController.createAuthor);
app.put("/authors/:id", authorController.updateAuthor);
app.delete("/authors/:id", authorController.deleteAuthor);

// Book routes
app.get("/books", bookController.getAllBooks);
app.get("/books/:isbn", bookController.getBookByIsbn);
app.post("/books", bookController.createBook);

// BookCopy routes
app.get("/books/:isbn/copies/:copyNo", bookCopyController.getCopy);
app.put("/books/:isbn/copies/:copyNo", bookCopyController.updateRate);
app.delete("/books/:isbn/copies/:copyNo", bookCopyController.deleteCopy);
app.put("/books/:isbn/copies/:copyNo/rent", bookCopyController.rentCopy);
app.put("/books/:isbn/copies/:copyNo/return", bookCopyController.returnCopy);

const port = 3000;
app.listen(port, () => {
  console.log(`bookcat-api listening on http://localhost:${port}`);
});
