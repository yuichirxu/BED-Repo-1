const express = require("express");
const sql = require("mssql");
const app = express();
app.use(express.json());

const dbConfig = require("./dbConfig");
const bookController = require("./controllers/bookController");
const bookCopyController = require("./controllers/bookCopyController");

app.get("/db-test", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection
      .request()
      .query("SELECT COUNT(*) AS Total FROM Author");
    res.json({ connected: true, authors: result.recordset[0].Total });
  } catch (err) {
    res.status(500).json({ connected: false, error: err.message });
  } finally {
    if (connection) await connection.close();
  }
});

app.get("/categories", (req, res) => {
  res.json([
    { id: 1, name: "Fiction" },
    { id: 2, name: "Non-Fiction" },
    { id: 3, name: "Biography" },
  ]);
});

// GET all authors
app.get("/authors", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection
      .request()
      .query("SELECT AuthorID, Name FROM Author");
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

// GET one author
app.get("/authors/:id", async (req, res) => {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: "Invalid author id" });
  }
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", authorId);
    const result = await request.query(
      "SELECT AuthorID, Name FROM Author WHERE AuthorID = @id",
    );
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

// POST new author
app.post("/authors", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", req.body.id);
    request.input("name", req.body.name);
    const result = await request.query(
      "INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@id, @name)",
    );
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

// PUT, change an author's name
app.put("/authors/:id", async (req, res) => {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: "Invalid author id" });
  }
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", authorId);
    request.input("name", req.body.name);
    const result = await request.query(
      "UPDATE Author SET Name = @name OUTPUT INSERTED.* WHERE AuthorID = @id",
    );
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

// DELETE author
app.delete("/authors/:id", async (req, res) => {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: "Invalid author id" });
  }
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", authorId);
    const result = await request.query(
      "DELETE FROM Author WHERE AuthorID = @id",
    );
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

// GET all books
app.get("/books", bookController.getAllBooks);

// GET one book by ISBN
app.get("/books/:isbn", bookController.getBookByIsbn);

// POST a new book and its author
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
