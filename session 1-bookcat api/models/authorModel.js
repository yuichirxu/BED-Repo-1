const sql = require("mssql");
const dbConfig = require("../dbConfig");

// Every author
async function getAllAuthors() {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection
      .request()
      .query("SELECT AuthorID, Name FROM Author");
    return result.recordset; // a list
  } finally {
    if (connection) await connection.close();
  }
}

// One author, or null if there is no such id
async function getAuthorById(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", id);
    const result = await request.query(
      "SELECT AuthorID, Name FROM Author WHERE AuthorID = @id",
    );
    if (result.recordset.length === 0) return null;
    return result.recordset[0];
  } finally {
    if (connection) await connection.close();
  }
}

// Add an author. Returns the new row
async function createAuthor(id, name) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", id);
    request.input("name", name);
    const result = await request.query(
      "INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@id, @name)",
    );
    return result.recordset[0];
  } finally {
    if (connection) await connection.close();
  }
}

// Change an author's name. Returns the updated row, or null if no such id
async function updateAuthor(id, name) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", id);
    request.input("name", name);
    const result = await request.query(
      "UPDATE Author SET Name = @name OUTPUT INSERTED.* WHERE AuthorID = @id",
    );
    if (result.rowsAffected[0] === 0) return null;
    return result.recordset[0];
  } finally {
    if (connection) await connection.close();
  }
}

// Delete an author. Returns true if a row was deleted, false if no such id
async function deleteAuthor(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", id);
    const result = await request.query(
      "DELETE FROM Author WHERE AuthorID = @id",
    );
    return result.rowsAffected[0] > 0;
  } finally {
    if (connection) await connection.close();
  }
}

// How many authors there are (used by GET /db-test)
async function countAuthors() {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection
      .request()
      .query("SELECT COUNT(*) AS Total FROM Author");
    return result.recordset[0].Total; // a number
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = {
  getAllAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor,
  countAuthors,
};
